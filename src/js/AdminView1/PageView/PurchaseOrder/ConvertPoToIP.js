import React, { useCallback, useEffect, useState } from 'react';
import SideMaintenance2 from '../../../component/SideMaintenance2';
import '../../view.css';
import '../Chartview.css';
import SearchIcon from '@mui/icons-material/Search';
import NotificationsNoneIcon from '@mui/icons-material/NotificationsNone';
import AccountCircleIcon from '@mui/icons-material/AccountCircle';
import DeleteIcon from '@mui/icons-material/Delete';
import { MenuItem, Grid, IconButton, Paper, TextField, FormControl, InputLabel, Select, Typography, styled, Box, Autocomplete, Modal, Backdrop, TableContainer, OutlinedInput, InputAdornment, Divider } from '@mui/material'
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
import { ENDPOINT_URL } from '../../../apiConfig';
import { v4 } from 'uuid';
import { useNavigate, useParams } from 'react-router-dom';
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
import { invalidateCache } from '../../../utils/apiCache';
import { findMatchingPurchaseLine, resolvePurchaseLineUnitCostUSD } from '../../../utils/cogsUtils';
import { notifyError } from '../../../utils/nonBlockingDialog';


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

function ConvertPoToIP() {
  const { id } = useParams();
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
  const [itemPurchaseDate, setItemPurchaseDate] = useState(() => {
    const date = new Date()
    return dayjs(date)
  });
  const [itemPurchaseNumber, setItemPurchaseNumber] = useState(0);
  const [manufacturer, setManufacturer] = useState("");
  const [reason, setReason] = useState("");
  const [projects, setProject] = useState([]);
  const [maintenance, setMaintenance] = useState([]);
  const [note, setNote] = useState("");
  const [inputValue2, setInputValue2] = React.useState('');
  const [inputValue4, setInputValue4] = React.useState('');
  const [manufacturerNumber, setManufacturerNumber] = useState(0);
  const [manufacturerID, setManufacturerID] = useState("");
  const [supplier, setSupplier] = useState([]);
  const [inputValue3, setInputValue3] = React.useState('');
  const [description, setDescription] = useState("");
  const [totalUSD, setTotalUSD] = useState(0);
  const [total, setTotal] = useState(0);
  const [totalFC, setTotalFC] = useState(0);
  const [items, setItems] = useState([]);
  const dateComment = dayjs(Date.now()).format('DD/MM/YYYY');
  const Create = {
    person: user.data.userName + ' CREATED ',
    dateComment
  }
  const [projectName, setProjectName] = useState({});
  const [purchase, setPurchase] = useState([]);
  const [maintenanceInfo, setMaintenanceInfo] = useState([]);
  const [invoiceInfo, setInvoiceInfo] = useState([]);
  const [itemArray, setItemArray] = useState([])
  const [inputValue, setInputValue] = React.useState('');
  const [purchaseOrderData, setPurchaseOrderData] = useState(null);
  {/** Item Info Start */ }
  const [ItemInformation, setItemInformation] = useState([]);
  const [rate, setRate] = useState(0);
  const [invoice, setInvoice] = useState([]);

  useEffect(() => {
    const handleFetch = async () => {
      try {
        const resSupplier = await axios.get(`${ENDPOINT_URL}/Supplier`)
        setSupplier(resSupplier.data.data.reverse())
        const resItemOut = await axios.get(`${ENDPOINT_URL}/get-last-saved-itemPurchase`)
        setItemPurchaseNumber((parseInt(resItemOut.data?.data?.itemPurchaseNumber || resItemOut.data?.itemPurchaseNumber || 0)) + 1)
        const resItem = await axios.get(`${ENDPOINT_URL}/item`)
        setItemInformation(resItem.data.data.reverse())
        const resProject = await axios.get(`${ENDPOINT_URL}/projects`)
        setProject(resProject.data.data.reverse());
        const resMaintenance = await axios.get(`${ENDPOINT_URL}/maintenance?summary=true`)
        setMaintenance(resMaintenance.data.data.reverse());
        const res = await axios.get(`${ENDPOINT_URL}/rate`)
        res.data.data.map((row) => setRate(row.rate))
        const resPurchase = await axios.get(`${ENDPOINT_URL}/purchase?summary=true`)
        const resInvoice = await axios.get(`${ENDPOINT_URL}/invoice?summary=true`)
        const newData = resInvoice.data?.data?.filter((row) => !resPurchase.data.data.some((Item) => Item._id === row.ReferenceName2) && !resMaintenance.data.data.some((Item2) => Item2.ReferenceName === row._id && Item2._id === row.ReferenceName))
        setInvoice(newData)
      } catch (error) {
        console.error('Error fetching data:', error);
      }
    }
    handleFetch()
  }, [])
  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await axios.get(`${ENDPOINT_URL}/get-purchaseOrder/${id}`)
        const poData = res.data.data;
        setPurchaseOrderData(poData);
        setReason(poData.reason);
        setDescription(poData.description);
        setItems(poData.itemsQtyArray.map((row) => ({
          idRow: row.idRow,
          itemName: row.itemName,
          itemDescription: (row.itemDescription || '').toUpperCase(),
          ...(row.newDescription && String(row.newDescription).trim() !== '' ? { newDescription: String(row.newDescription).trim().toUpperCase() } : {}),
          orderedQty: row.itemQty,
          itemQty: row.qtyBuy,
          itemRate: row.itemRate,
          Taux: row.Taux,
          cost: 0,
          amountFc: 0,
          totalAmountUSD: row.totalAmountUSD,
          fcConvertToUsd: row.fcConvertToUsd,
          fcConvertToUsdTotal: row.fcConvertToUsdTotal,
          totalAmount: row.totalAmount,
          totalAmountFC: row.totalAmountFC
        })));
        setDescription(res.data.data.description);
        setManufacturer(res.data.data.manufacturer);
        setManufacturerNumber(Number(res.data?.data?.manufacturerNumber || res.data?.manufacturerNumber || 0));
        setProjectName({
          _id: res.data.data.reference._id,
          name: res.data.data.reference.referenceName
        });
      } catch (error) {
        console.error('Error fetching data:', error);
      }
    }
    fetchData()
  }, [id])

  const handleReason = (e) => {
    setReason(e.target.value)
    setProjectName(e.target.value === 'Other' ? null : {})
    setDescription("")
    setItems([])
  }

  useEffect(() => {
    const fetchPur = async () => {
      if (!projectName?._id) {
        setPurchase([]);
        setMaintenanceInfo([]);
        setInvoiceInfo([]);
        return;
      }
      if (reason === 'Project') {
        try {
          const resPurchase = await axios.get(`${ENDPOINT_URL}/purchase?summary=true`)
          setPurchase(resPurchase.data?.data?.filter((row) => row.projectName?._id === projectName._id));
        } catch (error) {
          console.log(error)
        }
      } else if (reason === 'Maintenance') {
        const resM = await axios.get(`${ENDPOINT_URL}/maintenance?summary=true`)
        setMaintenanceInfo(resM.data?.data?.filter((row) => row._id === projectName._id));
      } else if (reason === 'Invoice') {
        const resM = await axios.get(`${ENDPOINT_URL}/invoice?summary=true`)
        setInvoiceInfo(resM.data?.data?.filter((row) => row._id === projectName._id));
      }
    }

    fetchPur()
  }, [reason, projectName])

  const handleChangeItem = (idRow, newValue) => {
    const selectedOptions = newValue
    setItems(items => items.map((row) => row.idRow === idRow ? {
      ...row,
      itemName: {
        _id: selectedOptions?._id,
        itemName: selectedOptions?.itemName,
      },
      itemDescription: selectedOptions?.itemDescription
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
    list[i][name] = (typeof value === 'string' && name !== 'password' && name !== 'email') ? value.toUpperCase() : value;
    list[i]['totalAmountUSD'] = Math.round((list[i]['itemQty'] * list[i]['itemRate']) * 100) / 100;
    list[i]['fcConvertToUsd'] = Math.round((list[i]['totalAmountFC'] / list[i]['Taux']) * 100) / 100;
    list[i]['fcConvertToUsdTotal'] = Math.round((parseFloat(list[i]['fcConvertToUsd']) + parseFloat(list[i]['totalAmount'])) * 100) / 100;

    setItems(list);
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
      totalAmountFC: 0
    }]);
  }
  const addItemRow = (i) => {
    const newItem = {
      idRow: v4(),
      itemName: {},
      itemDescription: "",
      Taux: rate,
      itemQty: 0,
      itemRate: 0,
      cost: 0,
      amountFc: 0,
      totalAmountUSD: 0,
      fcConvertToUsd: 0,
      fcConvertToUsdTotal: 0,
      totalAmount: 0,
      totalAmountFC: 0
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
        itemName: null
      },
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
    const result0 = items.reduce((sum, row) => sum + parseFloat(row.fcConvertToUsdTotal), 0)
    setTotalUSD(result0.toFixed(2))
    const result1 = items.reduce((sum, row) => sum + parseFloat(row.totalAmount), 0)
    setTotal(result1.toFixed(2))
    const result2 = items.reduce((sum, row) => sum + parseFloat(row.totalAmountFC), 0)
    setTotalFC(result2.toFixed(2))

  })
  {/** Item Info End */ }

  const handleChangeSupplier = (newValue) => {
    const selectedOptions = supplier.find((option) => option === newValue)
    setManufacturer(selectedOptions?.storeName);
    setManufacturerID(selectedOptions?._id)
  }
  const handleClearCustomer = () => {
    setManufacturer(null)
  }

  const filterItemInformation = ItemInformation.filter(option => !items.find((row) => option._id === row.itemName?._id && option.typeItem === "Goods"))
  {/** purchase start**/ }
// Safe Update Logic: handleUpdatePurchase and onStatusUpdate will now fetch and merge records on-the-fly during submission
const arrayItemRelated = items.filter((row) => row.itemQty !== 0 || row.newDescription !== undefined).map(row => ({
  ...row,
  itemDescription: (row.itemDescription || '').toUpperCase(),
  ...(row.newDescription && String(row.newDescription).trim() !== '' ? { newDescription: String(row.newDescription).trim().toUpperCase() } : {})
}))

  const handleUpdatePurchase = async () => {
    if (arrayItemRelated.length === 0 || !projectName?._id) return;

    try {
      if (reason === 'Project') {
        const resPur = await axios.get(`${ENDPOINT_URL}/purchase?summary=true`);
        const relevantPurchases = resPur.data?.data?.filter((row) => row.projectName?._id === projectName._id);

        for (const purchaseRow of relevantPurchases) {
          const currentRes = await axios.get(`${ENDPOINT_URL}/get-purchase/${purchaseRow._id}`);
          const currentData = currentRes.data.data;

          const updatedItems = currentData.items.map((Item) => {
            const RelatedItem = arrayItemRelated.find((Item2) => Item2.idRow === Item.idRow);
            if (RelatedItem) {
              const itemBuy = parseFloat(Item.itemBuy || 0) + parseFloat(RelatedItem.itemQty || 0);
              const itemCost = parseFloat(RelatedItem.itemRate || 0) !== 0 ? parseFloat(RelatedItem.itemRate) : parseFloat(Item.itemCost || 0);
              const totalGenerale = itemCost * itemBuy;
              return { ...Item, itemBuy, itemCost, totalGenerale };
            }
            return Item;
          });

          // Append manually added items that were not originally in the purchase order
          const newItems = arrayItemRelated.filter((Item2) => !currentData.items.some((Item) => Item.idRow === Item2.idRow));
          newItems.forEach((RelatedItem) => {
            const itemBuy = parseFloat(RelatedItem.itemQty || 0);
            const itemCost = parseFloat(RelatedItem.itemRate || 0) !== 0 ? parseFloat(RelatedItem.itemRate) : parseFloat(RelatedItem.cost || 0);
            const totalGenerale = itemCost * itemBuy;
            updatedItems.push({
              idRow: RelatedItem.idRow,
              itemName: {
                _id: RelatedItem.itemName?._id || "",
                itemName: RelatedItem.itemName?.itemName || ""
              },
              newDescription: RelatedItem.newDescription,
              itemDescription: RelatedItem.itemDescription || "",
              itemDiscount: 0,
              itemQty: 0, // Originally requested 0
              itemRate: RelatedItem.itemRate || 0,
              itemCost: itemCost,
              totalAmount: 0,
              discount: 0,
              percentage: 0,
              itemAmount: 0,
              totalCost: 0,
              totalGenerale: totalGenerale,
              itemBuy: itemBuy,
              itemWeight: "",
              stock: RelatedItem.stock || 0,
              itemOut: 0,
              newItemOut: 0
            });
          });

          const purchaseAmount2 = updatedItems.reduce((sum, row) => sum + (parseFloat(row.totalGenerale) || 0), 0);
          await axios.put(`${ENDPOINT_URL}/update-purchase/${purchaseRow._id}`, { items: updatedItems, purchaseAmount2 });
        }
      } else if (reason === 'Maintenance') {
        const resM = await axios.get(`${ENDPOINT_URL}/maintenance?summary=true`);
        const relevantMaintenance = resM.data?.data?.filter((row) => row._id === projectName._id);

        for (const maintenanceRow of relevantMaintenance) {
          const currentRes = await axios.get(`${ENDPOINT_URL}/get-maintenance/${maintenanceRow._id}`);
          const currentData = currentRes.data.data;

          const updatedItems = currentData.items.map((Item) => {
            const RelatedItem = findMatchingPurchaseLine(Item, arrayItemRelated);
            if (RelatedItem) {
              const itemBuy = parseFloat(Item.itemBuy || 0) + parseFloat(RelatedItem.itemQty || 0);
              const effectiveRate = resolvePurchaseLineUnitCostUSD(RelatedItem);
              const itemCost = effectiveRate > 0 ? effectiveRate : parseFloat(Item.itemCost || 0);
              const totalGenerale = Math.round((itemCost * itemBuy) * 100) / 100;
              return { ...Item, itemBuy, itemCost, totalGenerale };
            }
            return Item;
          });

          // Append manually added items that were not originally in the maintenance request
          const newItems = arrayItemRelated.filter((Item2) => !currentData.items.some((Item) => findMatchingPurchaseLine(Item, [Item2])));
          newItems.forEach((RelatedItem) => {
            const itemBuy = parseFloat(RelatedItem.itemQty || 0);
            const effectiveRate = resolvePurchaseLineUnitCostUSD(RelatedItem);
            const totalGenerale = Math.round((effectiveRate * itemBuy) * 100) / 100;
            updatedItems.push({
              idRow: RelatedItem.idRow,
              itemName: {
                _id: RelatedItem.itemName?._id || "",
                itemName: RelatedItem.itemName?.itemName || ""
              },
              newDescription: RelatedItem.newDescription,
              itemDescription: RelatedItem.itemDescription || "",
              itemDiscount: 0,
              itemQty: 0,
              itemRate: RelatedItem.itemRate || 0,
              itemCost: RelatedItem.itemRate || 0,
              totalAmount: 0,
              discount: 0,
              percentage: 0,
              itemAmount: 0,
              totalCost: 0,
              totalGenerale: totalGenerale,
              itemBuy: itemBuy,
              itemWeight: "",
              stock: RelatedItem.stock || 0,
              itemOut: 0,
              newItemOut: 0
            });
          });

          await axios.put(`${ENDPOINT_URL}/update-maintenance/${maintenanceRow._id}`, { items: updatedItems });
        }
      } else if (reason === 'Invoice') {
        const resI = await axios.get(`${ENDPOINT_URL}/invoice?summary=true`);
        const relevantInvoices = resI.data?.data?.filter((row) => row._id === projectName._id);

        for (const invoiceRow of relevantInvoices) {
          const currentRes = await axios.get(`${ENDPOINT_URL}/get-invoice/${invoiceRow._id}`);
          const currentData = currentRes.data.data;

          const updatedItems = currentData.items.map((Item) => {
            const RelatedItem = findMatchingPurchaseLine(Item, arrayItemRelated);
            if (RelatedItem) {
              const itemBuy = parseFloat(Item.itemBuy || 0) + parseFloat(RelatedItem.itemQty || 0);
              const effectiveRate = resolvePurchaseLineUnitCostUSD(RelatedItem);
              const itemCost = effectiveRate > 0 ? effectiveRate : parseFloat(Item.itemCost || 0);
              const totalGenerale = Math.round((itemCost * itemBuy) * 100) / 100;
              return { ...Item, itemBuy, itemCost, totalGenerale };
            }
            return Item;
          });

          // Append manually added items that were not originally in the invoice request
          const newItems = arrayItemRelated.filter((Item2) => !currentData.items.some((Item) => findMatchingPurchaseLine(Item, [Item2])));
          newItems.forEach((RelatedItem) => {
            const itemBuy = parseFloat(RelatedItem.itemQty || 0);
            const effectiveRate = resolvePurchaseLineUnitCostUSD(RelatedItem);
            const totalGenerale = Math.round((effectiveRate * itemBuy) * 100) / 100;
            updatedItems.push({
              idRow: RelatedItem.idRow,
              itemName: {
                _id: RelatedItem.itemName?._id || "",
                itemName: RelatedItem.itemName?.itemName || ""
              },
              newDescription: RelatedItem.newDescription,
              itemDescription: RelatedItem.itemDescription || "",
              itemDiscount: 0,
              itemQty: 0,
              itemRate: RelatedItem.itemRate || 0,
              itemCost: RelatedItem.itemRate || 0,
              totalAmount: 0,
              discount: 0,
              percentage: 0,
              itemAmount: 0,
              totalCost: 0,
              totalGenerale: totalGenerale,
              itemBuy: itemBuy,
              itemWeight: "",
              stock: RelatedItem.stock || 0,
              itemOut: 0,
              newItemOut: 0
            });
          });

          await axios.put(`${ENDPOINT_URL}/update-invoice/${invoiceRow._id}`, { items: updatedItems });
        }
      }
    } catch (error) {
      console.error('Error in handleUpdatePurchase (Convert PO Safe Merge):', error);
    }
  }
  {/** purchase end */ }
  {/** update Item Qty Start 
   const handleUpdateQty = async () => {
    const initialState = {}
    const QtyUpdate = {}
    //Get Qty Arrays
   const QtyNew = arrayItemRelated.filter((Item)=> Item.itemName._id !== undefined).map((Item)=> Item.itemQty )
    //Get ItemName Id
    arrayItemRelated.filter((Item)=> Item.itemName._id !== undefined).forEach((Item,index)=> {
      initialState[`id${index+1}`] = {ids : Item.itemName._id}
    })
      // Get Value
     const getRequestId = Object.values(initialState).map(({ids})=>{
      return axios.get(`${ENDPOINT_URL}/get-item/${ids}`)
    })
    try {
      const res = await Promise.all(getRequestId);
      res.forEach((resp, index)=> { QtyUpdate[`id${index+1}`] = {ids: resp.data.data._id ,data : { itemQuantity: (Number(resp.data?.data?.itemQuantity || resp.data?.itemQuantity || 0)) + Number(QtyNew[index])}}})
     }catch (error) {
      notifyError('An error as occur');
    }// Update Value 
    const updateRequest = Object.values(QtyUpdate).map(({ids, data})=>{
      return axios.put(`${ENDPOINT_URL}/update-item/${ids}`,data)
     }) 
     try {
       await Promise.all(updateRequest);
     }catch (error) {
      notifyError('An error as occur');
    }
  } 
  {/** update Item Qty End */}
  {/** loading Start */ }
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
      navigate('/PurchaseOrderViewAdmin')
    } else if (decision === 'stay') {
      handleClose();
    }
  }
  const reasonInfo = (projectName && typeof projectName === 'object')
    ? (projectName.name || projectName.projectName || '')
    : (typeof projectName === 'string' ? projectName : (description || ''));
  const handleCreateNotification = async (ReferenceInfo, ReferenceInfoNumber) => {
    const data = {
      idInfo: ReferenceInfo,
      person: user.data.userName + ' Created ',
      reason: 'IP-' + ReferenceInfoNumber + ' For ' + reasonInfo,
      dateNotification: new Date()
    }
    try {
      await axios.post(`${ENDPOINT_URL}/create-notification`, data)
    } catch (error) {
      console.log(error)
    }
  }
  const onStatusUpdate = async (ReferenceInfo, ReferenceInfoNumber) => {
    try {
      // Fetch latest PO record to avoid overwriting concurrent changes
      const currentPORes = await axios.get(`${ENDPOINT_URL}/get-purchaseOrder/${id}`);
      const latestPOData = currentPORes.data.data;

      // Logic to merge current form items with original PO items to avoid data loss
      const mergedItems = latestPOData.itemsQtyArray.map(originalItem => {
        const updatedItem = items.find(i => i.idRow === originalItem.idRow);
        if (updatedItem) {
          return {
            ...originalItem,
            itemQty: originalItem.itemQty,
            qtyBuy: updatedItem.itemQty,
            itemRate: updatedItem.itemRate,
            Taux: updatedItem.Taux,
            totalAmountUSD: updatedItem.totalAmountUSD,
            fcConvertToUsd: updatedItem.fcConvertToUsd,
            fcConvertToUsdTotal: updatedItem.fcConvertToUsdTotal,
            totalAmount: updatedItem.totalAmount,
            totalAmountFC: updatedItem.totalAmountFC
          };
        }
        return originalItem;
      });

      const existingIds = new Set(latestPOData.itemsQtyArray.map(i => i.idRow));
      const addedItems = arrayItemRelated.filter(i => !existingIds.has(i.idRow)).map(newItem => ({
        ...newItem,
        itemQty: newItem.itemQty,
        qtyBuy: newItem.itemQty
      }));

      const finalItems = [...mergedItems, ...addedItems];

      const data = {
        ...latestPOData,
        Converted: true,
        IpRelated: {
          id: ReferenceInfo,
          number: ReferenceInfoNumber
        },
        itemsQtyArray: finalItems
      }
      await axios.put(`${ENDPOINT_URL}/update-purchaseOrder/${id}`, data);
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
  {/** loading End */ }
  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving('true')
    const cleanedProjectName = (reason === 'Other' || !projectName || Object.keys(projectName).length === 0 || (!projectName._id && !projectName.name && !projectName.projectName))
      ? null
      : projectName;
    const data = {
      POID: id,
      itemPurchaseDate,
      itemPurchaseNumber,
      manufacturer, manufacturerID, status: "UnPaid",
      manufacturerNumber,
      description, Create, totalUSD, total, totalFC, items: arrayItemRelated, reason, projectName: cleanedProjectName, note
    }
    try {
      const res = await axios.post(`${ENDPOINT_URL}/create-itemPurchase`, data);
      if (res) {
        invalidateCache('/itemPurchase');
        // Open Loading View
        const ReferenceInfo = res.data.data._id
        const ReferenceInfoNumber = res.data.data.itemPurchaseNumber
        await onStatusUpdate(ReferenceInfo, ReferenceInfoNumber)
        await handleCreateNotification(ReferenceInfo, ReferenceInfoNumber)
        await handleQty();
        await handleUpdatePurchase();
        handleOpen();
      } else {
        console.log('An Error as Occur');
      }
    } catch (error) {
      if (error) {
        notifyError("CRITICAL ERROR IN CONVERT: " + (error.response?.data?.message || error.response?.data || error.message || String(error)));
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
  const newArray2 = search2 !== '' ? items.filter((Item) =>
    Item.itemName && Item.itemName.itemName.toLowerCase().includes(search2.toLowerCase()) ||
    Item.itemDescription && Item.itemDescription.toLowerCase().includes(search2.toLowerCase()) ||
    Item.newDescription && Item.newDescription.toLowerCase().includes(search2.toLowerCase())
  ) : items

  const tableRows = reason !== 'Other' ? newArray2.map((Item, i) => {
    const related = itemArray.find((row) => row.idRow === Item.idRow)
    const AutoPaper1 = useCallback(({ children, ...other }) => (
                    <Box {...other} sx={{ backgroundColor: 'white', zIndex: 10 }}>
                      {children}
                      <button onClick={(e) => handleOpenOpenAutocomplete2(e)} disabled={user.data.role === 'User'} onMouseDown={(e) => e.preventDefault()} className='btnCustomer7' style={{ width: '100%' }}>
                        ADD NEW Item
                      </button>
                    </Box>
                  ), [user?.data?.role]);
    const AutoPaper2 = useCallback(({ children, ...other }) => (
                    <Box {...other} sx={{ backgroundColor: 'white', zIndex: 10 }}>
                      {children}
                      <button onClick={(e) => handleOpenOpenAutocomplete2(e)} disabled={user.data.role === 'User'} onMouseDown={(e) => e.preventDefault()} className='btnCustomer7' style={{ width: '100%' }}>
                        ADD NEW Item
                      </button>
                    </Box>
                  ), [user?.data?.role]);
    const AutoPaper3 = useCallback(({ children, ...other }) => (
                            <Box {...other} sx={{ backgroundColor: 'white', left: '0', marginTop: '10px' }}>
                              {children}
                              <div>
                                <button onClick={(e) => handleOpenOpenAutocomplete1(e)} disabled={user.data.role === 'User'} onMouseDown={(e) => e.preventDefault()} className='btnCustomer7' style={{ width: '100%' }}>
                                  ADD NEW SUPPLIER
                                </button>
                              </div>
                            </Box>
                          ), [user?.data?.role]);
    return (
      <tr key={Item.idRow}>
        <td ><DragIndicatorRounded /></td>
        <td  >
          {
            (Boolean(Item.newDescription && String(Item.newDescription).trim() !== '' && (!Item.itemName || (typeof Item.itemName === 'string' ? Item.itemName.trim() === '' : !Item.itemName._id && !Item.itemName.itemName)))) ? (
              <div style={{ display: 'flex', gap: '30px', alignItems: 'center' }}>
                <TextField
                  name='newDescription'
                  value={Item.newDescription}
                  multiline
                  placeholder='Note/Header'
                  rows={2}
                  onChange={(e) => handleChange(e, Item.idRow)}
                  sx={{ width: '300px', backgroundColor: 'white', fontWeight: 'bold' }}
                />
                <BlackTooltip title="Clear" placement='top'>
                  <IconButton onClick={() => handleShowAutocomplete(Item.idRow)} style={{ position: 'relative', float: 'right' }}>
                    <RemoveCircleOutline style={{ color: '#202a5a' }} />
                  </IconButton>
                </BlackTooltip>
              </div>
            ) : Item.itemName.itemName ? (
              <div style={{ display: 'flex', gap: '30px', alignItems: 'center' }}>
                <div>
                  <Typography sx={{ fontSize: '16px', fontWeight: 'bold' }}>{Item.itemName.itemName}</Typography>
                  <TextField
                    name='itemDescription'
                    value={Item.itemDescription}
                    multiline
                    placeholder='Description'
                    rows={3}
                    onChange={(e) => handleChange(e, Item.idRow)}
                    size="small"
                    disabled={user.data.role === 'User'}
                    sx={{ width: '300px', backgroundColor: 'white', fontSize: 12 }}
                  />
                </div>
                <BlackTooltip title="Clear" placement='top'>
                  <IconButton onClick={() => handleShowAutocomplete(Item.idRow)}>
                    <RemoveCircleOutline style={{ color: '#202a5a' }} />
                  </IconButton>
                </BlackTooltip>
              </div>
            ) : (
              <div style={{ display: 'flex', alignItems: 'center' }}>
                <Autocomplete
                  disableClearable
                  options={filterItemInformation}
                  getOptionLabel={(option) => option.itemName + '/' + option.itemBrand}
                  renderOption={(props, option) => (<Box {...props} sx={{ backgroundColor: '#f2f2f2' }}>{option.itemName + '/' + option.itemBrand}</Box>)}
                  renderInput={(params) => <TextField multiline rows={4} {...params} required />}
                  inputValue={inputValue}
                  onChange={(e, newValue) => handleChangeItem(Item.idRow, newValue)}
                  size="small"
                  onInputChange={(event, newInputValue) => setInputValue(newInputValue)}
                  filterOptions={(options, { inputValue }) => {
                    return options.filter(
                      (option) =>
                        option.itemName.toLowerCase().includes(inputValue.toLowerCase()) ||
                        option.itemBrand.toLowerCase().includes(inputValue.toLowerCase()) ||
                        option.itemDescription.toLowerCase().includes(inputValue.toLowerCase())
                    )
                  }}
                  PaperComponent={AutoPaper1}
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
            helperText={'Purchase Cost: $' + Item.cost}
            onChange={(e) => handleChange(e, Item.idRow)}
            size="small"
            sx={{ width: '100px', backgroundColor: 'white' }}
          />
        </td>
        <td style={{ textAlign: 'center' }}>
          <span style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>

            <TextField
              required
              name='totalAmountFC' id='totalAmountFC'
              value={Item.totalAmountFC}
              label='FC'
              onChange={(e) => handleChange(e, Item.idRow)}
              size="small"
              sx={{ width: '100px', backgroundColor: 'white' }}
            />
            <TextField
              required
              name='Taux' id='Taux'
              value={Item.Taux}
              onChange={(e) => handleChange(e, Item.idRow)}
              size="small"
              sx={{ width: '100px', backgroundColor: 'white' }}
            />
            <TextField
              required
              name='totalAmount' id='totalAmount'
              value={Item.totalAmount}
              label='$'
              size="small"
              onChange={(e) => handleChange(e, Item.idRow)}
              sx={{ width: '100px', backgroundColor: 'white' }}
            />
          </span>
          <span>Total Cost USD: {Item.totalAmountUSD?.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</span>
        </td>
        <td id='amountTotalInvoice'>{Item.fcConvertToUsdTotal?.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</td>
      </tr>
    )
  }) : null
  const tableRows2 = newArray2.map((Item, i) => {
    return (
      <tr key={Item.idRow}>
        <td ><DragIndicatorRounded /></td>
        <td  >
          {
            (Boolean(Item.newDescription && String(Item.newDescription).trim() !== '' && (!Item.itemName || (typeof Item.itemName === 'string' ? Item.itemName.trim() === '' : !Item.itemName._id && !Item.itemName.itemName)))) ? (
              <div style={{ display: 'flex', gap: '30px', alignItems: 'center' }}>
                <TextField
                  name='newDescription'
                  value={Item.newDescription}
                  multiline
                  placeholder='Note/Header'
                  rows={2}
                  onChange={(e) => handleChange(e, Item.idRow)}
                  sx={{ width: '300px', backgroundColor: 'white', fontWeight: 'bold' }}
                />
                <BlackTooltip title="Clear" placement='top'>
                  <IconButton onClick={() => handleShowAutocomplete(Item.idRow)} style={{ position: 'relative', float: 'right' }}>
                    <RemoveCircleOutline style={{ color: '#202a5a' }} />
                  </IconButton>
                </BlackTooltip>
              </div>
            ) : Item.itemName.itemName ? (
              <div style={{ display: 'flex', gap: '30px', alignItems: 'center' }}>
                <div>
                  <Typography sx={{ fontSize: '16px', fontWeight: 'bold' }}>{Item.itemName.itemName}</Typography>
                  <TextField
                    name='itemDescription'
                    value={Item.itemDescription}
                    multiline
                    placeholder='Description'
                    rows={3}
                    onChange={(e) => handleChange(e, Item.idRow)}
                    size="small"
                    disabled={user.data.role === 'User'}
                    sx={{ width: '300px', backgroundColor: 'white', fontSize: 12 }}
                  />
                </div>
                <BlackTooltip title="Clear" placement='top'>
                  <IconButton onClick={() => handleShowAutocomplete(Item.idRow)}>
                    <RemoveCircleOutline style={{ color: '#202a5a' }} />
                  </IconButton>
                </BlackTooltip>
              </div>
            ) : (
              <div style={{ display: 'flex', alignItems: 'center' }}>
                <Autocomplete
                  disableClearable
                  options={filterItemInformation}
                  getOptionLabel={(option) => option.itemName + '/' + option.itemBrand}
                  renderOption={(props, option) => (<Box {...props} sx={{ backgroundColor: '#f2f2f2' }}>{option.itemName + '/' + option.itemBrand}</Box>)}
                  renderInput={(params) => <TextField multiline rows={4} {...params} required />}
                  inputValue={inputValue}
                  onChange={(e, newValue) => handleChangeItem(Item.idRow, newValue)}
                  size="small"
                  onInputChange={(event, newInputValue) => setInputValue(newInputValue)}
                  filterOptions={(options, { inputValue }) => {
                    return options.filter(
                      (option) =>
                        option.itemName.toLowerCase().includes(inputValue.toLowerCase()) ||
                        option.itemBrand.toLowerCase().includes(inputValue.toLowerCase()) ||
                        option.itemDescription.toLowerCase().includes(inputValue.toLowerCase())
                    )
                  }}
                  PaperComponent={AutoPaper2}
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
            helperText={'Purchase Cost: $' + Item.cost}
            onChange={(e) => handleChange(e, Item.idRow)}
            size="small"
            sx={{ width: '100px', backgroundColor: 'white' }}
          />
        </td>
        <td style={{ textAlign: 'center' }}>
          <span style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>

            <TextField
              required
              name='totalAmountFC' id='totalAmountFC'
              value={Item.totalAmountFC}
              label='FC'
              onChange={(e) => handleChange(e, Item.idRow)}
              size="small"
              sx={{ width: '100px', backgroundColor: 'white' }}
            />
            <TextField
              required
              name='Taux' id='Taux'
              value={Item.Taux}
              onChange={(e) => handleChange(e, Item.idRow)}
              size="small"
              sx={{ width: '100px', backgroundColor: 'white' }}
            />
            <TextField
              required
              name='totalAmount' id='totalAmount'
              value={Item.totalAmount}
              label='$'
              size="small"
              onChange={(e) => handleChange(e, Item.idRow)}
              sx={{ width: '100px', backgroundColor: 'white' }}
            />
          </span>
          <span>Total Cost USD: {Item.totalAmountUSD?.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</span>
        </td>
        <td id='amountTotalInvoice'>{Item.fcConvertToUsdTotal?.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</td>
        <td align="center" >
          <LightTooltip title="Delete" sx={{}}>
            <IconButton onClick={() => deleteItem(Item.idRow)} >
              <DeleteIcon style={{ cursor: 'pointer', color: 'red' }} />
            </IconButton>
          </LightTooltip>
          <BlackTooltip title="New-Row" placement="bottom">
            <span>
              <IconButton onClick={() => addItemRow(i)} disabled={reason === 'Project'}>
                <Add style={{ color: '#202a5a' }} />
              </IconButton>
            </span>
          </BlackTooltip>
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
              Make new Item Purchase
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
              <form onSubmit={handleSubmit}>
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
                      manufacturer !== null && manufacturer !== '' ? (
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
                          PaperComponent={AutoPaper3}
                          renderInput={(params) => <TextField {...params} label="Manufacturer" required />}
                        />
                      )
                    }
                  </Grid>
                  <Grid item xs={4}>
                    <TextField
                      id='manufacturerNumber'
                      name='manufacturerNumber'
                      label='Reference'
                      value={manufacturerNumber}
                      onChange={(e) => setManufacturerNumber(e.target.value)}
                      sx={{ width: '100%', backgroundColor: 'white' }}
                    />
                  </Grid>
                  <Grid item xs={4}>
                    <FormControl sx={{ width: '100%' }}>
                      <InputLabel id="reason">Reason</InputLabel>
                      <Select
                        disabled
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
                      reason === 'Other' ? (
                        <TextField
                          id='description'
                          name='description'
                          label='Description'
                          value={description}
                          onChange={(e) => setDescription(e.target.value)}
                          sx={{ width: '100%', backgroundColor: 'white' }}
                        />
                      ) : (
                        <div>
                          <div style={{ display: 'flex', gap: '80px' }}>
                            <Typography>{(projectName && typeof projectName === 'object') ? (projectName.name || projectName.projectName || '') : (typeof projectName === 'string' ? projectName : '')}</Typography>
                          </div>
                        </div>
                      )
                    }
                  </Grid>
                  <Grid item xs={12}>
                    <div>
                      <div style={{ position: 'fixed', zIndex: 1, float: 'right', right: '-6px' }}>
                        <BlackTooltip title="Add" placement="bottom">
                          <span>
                            <IconButton onClick={addItem} disabled={reason === 'Project' || reason === 'Maintenance'}>
                              <Add className='btn1' style={{ fontSize: '40px' }} />
                            </IconButton>
                          </span>
                        </BlackTooltip>
                      </div>
                      <TableContainer sx={{ marginLeft: '-15px' }}>
                        {
                          reason === 'Project' && (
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
                                    <td colSpan={3}>Total</td>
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
                                          value={totalUSD}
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
                        {
                          reason === 'Maintenance' && (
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
                                    <td colSpan={3}>Total</td>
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
                                          value={totalUSD}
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
                        {
                          reason === 'Invoice' && (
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
                                    <td colSpan={3}>Total</td>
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
                                          value={totalUSD}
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
                        {
                          reason === 'Other' && (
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
                                        value={totalUSD}
                                        sx={{ width: '120px', backgroundColor: 'white' }}
                                        startAdornment={<InputAdornment position="start">$</InputAdornment>}
                                      />
                                    </FormControl>
                                  </td>
                                </tr>
                              </tbody>
                            </table>
                          )
                        }
                      </TableContainer>
                    </div>
                  </Grid>
                  <Grid item xs={12}>
                    <TextField
                      id='note'
                      name='note'
                      multiline
                      rows={4}
                      value={note}
                      label='Note'
                      onChange={(e) => setNote(e.target.value)}
                      sx={{ width: '60%', backgroundColor: 'white' }}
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
              <Typography>Do you want to stop creating customer ? </Typography>
              <p><span className="txt2" style={{ color: 'red' }}>Note :</span> <span className="txt2"> If you stop creating without saving, all your changes will be lost</span></p>
            </Grid>
            <br />
            <Grid item xs={6}>
              <button type='submit' onClick={() => navigate('/PurchaseOrderViewAdmin')} className='btnCustomer' style={{ width: '100%' }}>Yes</button>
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
                <button onClick={() => navigate('/PurchaseOrderViewAdmin')} className='btnCustomer'>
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
    </div>
  )
}

export default ConvertPoToIP
