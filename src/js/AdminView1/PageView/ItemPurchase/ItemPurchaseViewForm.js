import React, { useEffect, useState, useMemo, useCallback } from 'react';
import SideMaintenance2 from '../../../component/SideMaintenance2';
import '../../view.css';
import '../Chartview.css';
import SearchIcon from '@mui/icons-material/Search';
import NotificationsNoneIcon from '@mui/icons-material/NotificationsNone';
import AccountCircleIcon from '@mui/icons-material/AccountCircle';
import DeleteIcon from '@mui/icons-material/Delete';
import {MenuItem,Grid, IconButton,Paper,TextField, FormControl, InputLabel, Select, Typography,styled, Box, Autocomplete,Modal, Backdrop, TableContainer, OutlinedInput, InputAdornment,Divider, Card, CardMedia, CardContent, Pagination, Avatar, Checkbox, FormControlLabel, Alert, Chip} from '@mui/material'
import Tooltip,{tooltipClasses} from '@mui/material/Tooltip';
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
import { Add, ArrowUpwardOutlined, DragIndicatorRounded, Refresh, RemoveCircleOutline} from '@mui/icons-material';
import { ENDPOINT_URL } from '../../../apiConfig';
import { cachedGet, invalidateCache } from '../../../utils/apiCache';
import ShoppingCartOutlinedIcon from '@mui/icons-material/ShoppingCartOutlined';
import { Drawer as SideDrawer, Button } from '@mui/material';
import { v4 } from 'uuid';
import {  useNavigate } from 'react-router-dom';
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
import { findMatchingPurchaseLine, resolvePurchaseLineUnitCostUSD } from '../../../utils/cogsUtils';
import { evaluatePurchaseLinePriceGuard } from '../../../utils/purchasePriceGuard';
import { notifyError, notifyWarning } from '../../../utils/nonBlockingDialog';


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

function ItemPurchaseViewForm() {
    const navigate = useNavigate();
    const dispatch= useDispatch();
    const user = useSelector(selectCurrentUser);
  
    useEffect(()=> {
      const storesUserId = localStorage.getItem('user');
      const fetchUser = async () => {
        if (storesUserId) {
        try {
          const res = await  axios.get(`${ENDPOINT_URL}/get-employeeuser/${storesUserId}`)
          const Name = res.data.data.employeeName;
          const Role = res.data.data.role;
          dispatch(setUser({userName: Name, role: Role}));
        } catch (error) {
          console.error('Error fetching data:', error);
          dispatch(logOut())
        }
      }else {
        navigate('/');
      }
      }
      fetchUser()
    },[dispatch])
  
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
    const [itemPurchaseDate,setItemPurchaseDate]=useState(()=>{
      const date = new Date()
      return dayjs(date)
    });
    const [itemPurchaseNumber,setItemPurchaseNumber]=useState(0);
    const [manufacturer,setManufacturer]=useState("");
    const [manufacturerID,setManufacturerID]=useState("");
    const [reason,setReason] = useState("");
    const [projects,setProject] = useState([]);
    const [maintenance,setMaintenance] = useState([]);
    const [note,setNote] = useState("");
    const [inputValue2, setInputValue2] = React.useState('');
    const [inputValue3, setInputValue3] = React.useState('');
    const [inputValue4, setInputValue4] = React.useState('');
    const [manufacturerNumber,setManufacturerNumber]=useState(0);
    const [description,setDescription]=useState("");
    const [totalUSD,setTotalUSD]=useState(0);
    const [total,setTotal]=useState(0);
    const [totalFC,setTotalFC]=useState(0);
    const [items,setItems]=useState([]);
    const [supplier,setSupplier]=useState([]);
    const [CheckTvA, setCheckTvA] = useState(false);
    const dateComment = dayjs(Date.now()).format('DD/MM/YYYY-HH-mm');
    const Create = {person: user.data.userName+ ' CREATED ',
                   dateComment
                 }
    const [projectName,setProjectName] = useState({});
    const [purchase,setPurchase] = useState([]);
    const [maintenanceInfo,setMaintenanceInfo] = useState([]);
    const [invoiceInfo,setInvoiceInfo] = useState([]);
    const [itemArray,setItemArray] = useState([])
    const [autocompleteOptions, setAutocompleteOptions] = useState([]);
    const availableAutocompleteOptions = useMemo(
      () => (Array.isArray(autocompleteOptions) ? autocompleteOptions.filter(option => !items.find((row) => option._id === row.itemName?._id)) : []),
      [autocompleteOptions, items]
    );
    const [autocompleteLoading, setAutocompleteLoading] = useState(false);
    const [autocompleteSearch, setAutocompleteSearch] = useState('');
      {/** Item Info Start */}
      const [ItemInformation,setItemInformation]= useState([]);
      const [rate,setRate]= useState(0);
      const [invoice,setInvoice] = useState([]);
      useEffect(()=>{
        const handleFetch = async () => {
          try {
            const [resItemOut, resSupplier, resItem, resProject, resMaintenance, resRate, resPurchase, resInvoice] = await Promise.all([
              axios.get(`${ENDPOINT_URL}/get-last-saved-itemPurchase`),
              cachedGet(`${ENDPOINT_URL}/Supplier`),
              cachedGet(`${ENDPOINT_URL}/item-Information?summary=true&limit=10000`),
              cachedGet(`${ENDPOINT_URL}/projects`),
              cachedGet(`${ENDPOINT_URL}/maintenance?summary=true`),
              cachedGet(`${ENDPOINT_URL}/rate`),
              cachedGet(`${ENDPOINT_URL}/purchase?summary=true`),
              cachedGet(`${ENDPOINT_URL}/invoice?summary=true`)
            ]);

            const num = resItemOut.data && resItemOut.data.itemPurchaseNumber ? (parseInt(resItemOut.data?.data?.itemPurchaseNumber || resItemOut.data?.itemPurchaseNumber || 0)) : 0;
            setItemPurchaseNumber(num + 1);

            const supplierData = Array.isArray(resSupplier?.data?.data) ? [...resSupplier.data.data].reverse() : [];
            setSupplier(supplierData);

            const itemInfo = Array.isArray(resItem?.data?.itemI) ? [...resItem.data.itemI].reverse() : [];
            setItemInformation(itemInfo);

            const projectData = Array.isArray(resProject?.data?.data) ? [...resProject.data.data].reverse() : [];
            setProject(projectData);

            const maintenanceData = Array.isArray(resMaintenance?.data?.data) ? resMaintenance.data.data : [];
            setMaintenance([...maintenanceData].reverse());

            if (Array.isArray(resRate?.data?.data)) {
              resRate.data.data.forEach((row) => setRate(row.rate));
            }

            const purchaseData = Array.isArray(resPurchase?.data?.data) ? resPurchase.data.data : [];
            const invoiceData = Array.isArray(resInvoice?.data?.data) ? resInvoice.data.data : [];
            const purchaseIdSet = new Set(purchaseData.map(p => String(p._id)));
            const maintPairSet = new Set(maintenanceData.map(m => `${String(m._id)}::${String(m.ReferenceName || '')}`));

            const newData = invoiceData.filter((row) =>
              !purchaseIdSet.has(String(row.ReferenceName2 || '')) &&
              !maintPairSet.has(`${String(row.ReferenceName || '')}::${String(row._id)}`)
            );
            setInvoice(newData);
          } catch (error) {
            console.error('Error fetching data:', error);
          }
        }
        handleFetch()
      }, [])

      // Shop States
      const [shopOpen, setShopOpen] = useState(false);
      const [shopItems, setShopItems] = useState([]);
      const [shopSearch, setShopSearch] = useState('');
      const [shopPage, setShopPage] = useState(1);
      const [shopTotalPages, setShopTotalPages] = useState(1);
      const [shopLoading, setShopLoading] = useState(false);

      // Fetch Shop Items
      const fetchShop = async () => {
        setShopLoading(true);
        try {
          const res = await axios.get(`${ENDPOINT_URL}/item-shop?page=${shopPage}&limit=20&search=${encodeURIComponent(shopSearch)}`)
          setShopTotalPages(res.data.totalPages)
          setShopItems(res.data.items.filter((row) => String(row.typeItem || '').toLowerCase() === "goods" || !row.typeItem).reverse())
          setShopLoading(false)
        } catch (error) {
          console.error('Error fetching data:', error);
          setShopLoading(false)
        }
      }

      useEffect(() => {
        if (shopOpen) {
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

      const handleAddToItemPurchase = (shopItem) => {
        // Check if item already exists in items array
        const existingItemIndex = items.findIndex(item => item.itemName?._id === shopItem._id);

        if (existingItemIndex !== -1) {
          // Item exists, update quantity
          const updatedItems = [...items];
          const currentItem = updatedItems[existingItemIndex];
          const newQty = parseInt(currentItem.itemQty) + 1;

          updatedItems[existingItemIndex] = {
            ...currentItem,
            itemQty: newQty,
            totalAmountUSD: Math.round((newQty * currentItem.itemRate) * 100) / 100,
            fcConvertToUsdTotal: Math.round(((parseFloat(currentItem.totalAmountFC) / currentItem.Taux) + (newQty * currentItem.itemRate)) * 100) / 100,
          };
          setItems(updatedItems);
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
            itemQty: 1,
            itemRate: shopItem.itemCostPrice, // Use cost price for Item Purchase
            Taux: rate,
            cost: shopItem.itemCostPrice,
            amountFc: 0,
            totalAmountUSD: shopItem.itemCostPrice,
            fcConvertToUsd: 0,
            fcConvertToUsdTotal: shopItem.itemCostPrice,
            totalAmount: 0,
            totalAmountFC: 0
          };
          setItems([...items, newItem]);
        }
      }
      const handleReason = (e) => {
        setReason(e.target.value)
        setProjectName(e.target.value === 'Other' ? null : {})
        setDescription("")
        setItems([])
       }
       const handleChangeProject = (newValue) => {
        const selectedOptions = projects.find((option)=> option === newValue);
        const projNum = selectedOptions?.projectNumber !== undefined ? 'P-' + String(selectedOptions.projectNumber).padStart(6, '0') : '';
        const clientName = selectedOptions?.customerName?.customerName || '';
        const pName = selectedOptions?.projectName || '';
        let formattedName = pName;
        if (projNum) {
          formattedName = clientName ? `${projNum} / ${clientName} - ${pName}` : `${projNum} / ${pName}`;
        } else if (clientName) {
          formattedName = `${clientName} / ${pName}`;
        }
        setProjectName({
          _id: selectedOptions?._id,
          name: formattedName
        });
        setItems([]);
      }
       const handleChangeSupplier = (newValue) => {
        const selectedOptions = supplier.find((option)=> option === newValue)
        setManufacturer( selectedOptions?.storeName);
        setManufacturerID(selectedOptions?._id)
      }
      const handleChangeService = (newValue) => {
        const selectedOptions = maintenance.find((option) => option === newValue)
        const clientName = selectedOptions?.customerName?.customerName || (typeof selectedOptions?.customerName === 'string' ? selectedOptions.customerName : '') || '';
        const servName = 'M-' + String(selectedOptions?.serviceNumber || '').padStart(6, '0');
        const formattedName = clientName ? `${servName} / ${clientName}` : servName;
        setProjectName({
          _id: selectedOptions?._id,
          name: formattedName
        });
        setItemArray(selectedOptions?.items ? selectedOptions.items.filter((row) => (row.itemName?.itemName && row.itemName?.itemName !== '') || (row.newDescription && row.newDescription !== '')) : [])
        setItems([])
      }
      const handleChangeInvoice = (newValue) => {
        const selectedOptions = invoice.find((option) => option === newValue)
        const clientName = selectedOptions?.customerName?.customerName || (typeof selectedOptions?.customerName === 'string' ? selectedOptions.customerName : '') || '';
        const invNum = 'INV-' + String(selectedOptions?.invoiceNumber || '').padStart(6, '0');
        const formattedName = clientName ? `${invNum} / ${clientName}` : invNum;
        setProjectName({
          _id: selectedOptions?._id,
          name: formattedName
        });
        setItemArray(selectedOptions?.items ? selectedOptions.items.filter((row) => (row.itemName?.itemName && row.itemName?.itemName !== '') || (row.newDescription && row.newDescription !== '')) : [])
        setItems([])
      }
      useEffect(()=>{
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
                resPurchase.data?.data?.filter((row) => row.projectName?._id === projectName._id).map((row) => setItemArray(row.items.filter((row) => (row.itemName?.itemName && row.itemName?.itemName !== '') || (row.newDescription && row.newDescription !== ''))));
              } catch (error) {
                console.log(error)
              }
            } else if (reason === 'Maintenance') {
              const resM = await axios.get(`${ENDPOINT_URL}/maintenance?summary=true`)
              setMaintenanceInfo(resM.data?.data?.filter((row) => row._id === projectName._id));
              resM.data?.data?.filter((row) => row._id === projectName._id).map((row) => setItemArray(row.items.filter((row) => (row.itemName?.itemName && row.itemName?.itemName !== '') || (row.newDescription && row.newDescription !== ''))));
            } else if (reason === 'Invoice') {
              const resM = await axios.get(`${ENDPOINT_URL}/invoice?summary=true`)
              setInvoiceInfo(resM.data?.data?.filter((row) => row._id === projectName._id));
              resM.data?.data?.filter((row) => row._id === projectName._id).map((row) => setItemArray(row.items.filter((row) => (row.itemName?.itemName && row.itemName?.itemName !== '') || (row.newDescription && row.newDescription !== ''))));
            }
          }
      
        fetchPur()
      },[reason,projectName])
      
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
          itemDescription: newValue.itemDescription !== undefined && newValue.itemDescription !== null ? newValue.itemDescription : row.itemDescription,
          itemRate: newValue.itemCostPrice || 0,
          cost: newValue.itemCostPrice || 0,
          fcConvertToUsdTotal: (parseInt(row.itemQty || 0) * (newValue.itemCostPrice || 0)),
        } : row))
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
          return item;
        }));
      }
      const addItem = () => {
        setItems([...items, {
              idRow:v4(),
              itemName:{},
              itemDescription: "",
              itemQty:0,
              itemRate:0,
              Taux:rate,
              cost:0,
              amountFc:0,
              totalAmountUSD:0,
              fcConvertToUsd:0,
              fcConvertToUsdTotal:0,
              totalAmount:0,
              totalAmountFC:0,
              data: null,
              contentType: null,
            }]);
      }
      const addItemRow = (i) => {
        const newItem = {
          idRow:v4(),
          itemName:{},
          itemDescription: "",
          Taux:rate,
          itemQty:0,
          itemRate:0,
          cost:0,
          amountFc:0,
          totalAmountUSD:0,
          fcConvertToUsd:0,
          fcConvertToUsdTotal:0,
          totalAmount:0,
          totalAmountFC:0,
          data: null,
          contentType: null,
        }
        const update =[...items];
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
      const deleteItem = idRow =>{
        setItems(items => items.filter((Item)=> Item.idRow !==idRow));
      };
      const [openAutocomplete1, setOpenAutocomplete1] = useState(false);

const handleOpenOpenAutocomplete1 = (e) => {
  e.stopPropagation()
 setOpenAutocomplete1(true);
};
const handleCloseOpenAutocomplete1 = () => {
  setOpenAutocomplete1(false);
};
const handleCreateCustomer = (newCustomer)=> {
  setSupplier([newCustomer,...supplier])
}

    const [openAutocomplete2, setOpenAutocomplete2] = useState(false);
    const handleOpenOpenAutocomplete2 = (e) => {
    e.stopPropagation()
    setOpenAutocomplete2(true);
    };
    const handleCloseOpenAutocomplete2 = () => {
    setOpenAutocomplete2(false);
    };
    const handleCreateItem = (newItem)=> {
    setItemInformation([newItem,...ItemInformation])
    }
    useEffect (() => {
        const result0 = items.reduce((sum, row)=>  sum + parseFloat(row.fcConvertToUsdTotal || 0), 0)
        setTotalUSD(result0.toFixed(2))
        const result1 = items.reduce((sum, row)=>  sum + parseFloat(row.totalAmount || 0), 0)
        setTotal(result1.toFixed(2))
        const result2 = items.reduce((sum, row)=>  sum + parseFloat(row.totalAmountFC || 0), 0)
        setTotalFC(result2.toFixed(2))
    }, [items])
 {/** Item Info End */}

useEffect(()=>{
if (itemArray.length > 0) {
    const result =  itemArray.map((row)=>{
       return{
         idRow: row.idRow,
         itemName: row.itemName,
         itemDescription: row.itemDescription,
         itemQty:0,
         itemRate: 0,
         Taux:rate,
         amountFc: 0,
         cost:row.itemCost,
         fcConvertToUsd:0,
         fcConvertToUsdTotal:0,
         newDescription: row.newDescription,
         totalAmountUSD:0,
         totalAmount:0,
         totalAmountFC:0
       }
     })
     setItems(result)
}
 },[itemArray,rate])

 const filterItemInformation = ItemInformation.filter(option => !items.find((row) => option._id === row.itemName?._id && (String(option.typeItem || '').toLowerCase() === "goods" || !option.typeItem)))
{/** purchase start**/}
// Safe Update Logic: handleUpdatePurchase will now fetch and merge records on-the-fly during submission
const arrayItemRelated = items.filter((row)=>row.itemQty !== 0 && row.itemQty !== '').map(row => ({
  ...row,
  itemDescription: (row.itemDescription || '').toUpperCase(),
  ...(row.newDescription && String(row.newDescription).trim() !== '' ? { newDescription: String(row.newDescription).trim().toUpperCase() } : {})
}))

const handleUpdatePurchase = async () => {
  if (arrayItemRelated.length === 0) return;

  try {
    if (reason === 'Project' && projectName?._id) {
      // Fetch latest purchase data for this project to avoid overwriting concurrent changes
      const resPur = await axios.get(`${ENDPOINT_URL}/purchase?summary=true`);
      const relevantPurchases = resPur.data?.data?.filter((row) => row.projectName?._id === projectName._id);

      for (const purchaseRow of relevantPurchases) {
        // Fetch the ABSOLUTE latest record for this specific purchase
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
        await axios.put(`${ENDPOINT_URL}/update-purchase/${purchaseRow._id}`, {
          items: updatedItems,
          purchaseAmount2: purchaseAmount2
        });
      }
    } else if (reason === 'Maintenance' && projectName?._id) {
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
            itemRate: effectiveRate || RelatedItem.itemRate || 0,
            itemCost: effectiveRate,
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

        await axios.put(`${ENDPOINT_URL}/update-maintenance/${maintenanceRow._id}`, {
          items: updatedItems
        });
      }
    } else if (reason === 'Invoice' && projectName?._id) {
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
            itemRate: effectiveRate || RelatedItem.itemRate || 0,
            itemCost: effectiveRate,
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

        await axios.put(`${ENDPOINT_URL}/update-invoice/${invoiceRow._id}`, {
          items: updatedItems
        });
      }
    }
  } catch (error) {
    console.error('Error in handleUpdatePurchase (Safe Merge):', error);
    notifyWarning('An error occurred while updating linked records. Please check the data integrity.');
  }
}
{/** purchase end */}
   {/** update Item Qty Start */}
   const handleUpdateQty = async () => {
    const initialState = {}
    const QtyUpdate = {}
    //Get Qty Arrays
    const QtyNew = arrayItemRelated.filter((Item) => Item.itemName?._id !== undefined).map((Item) => Item.itemQty)
    //Get ItemName Id
    arrayItemRelated.filter((Item) => Item.itemName?._id !== undefined).forEach((Item, index) => {
      initialState[`id${index + 1}`] = { ids: Item.itemName?._id }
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
  {/** loading Start */}
const [loading,setLoading]= useState(false);
const [loadingOpenModal,setLoadingOpenModal] = useState(false);
const [loadingOpenModalUpdate,setLoadingOpenModalUpdate] = useState(false);
const [ErrorOpenModal,setErrorOpenModal] = useState(false);

const handleOpen = () => {
  setLoadingOpenModal(true);
  setLoading(true);
  setTimeout(()=> {
    setLoading(false);
  }, 500)
}
const handleOpenUpdate = () => {
  setLoadingOpenModalUpdate(true);
  setLoading(true);
  setTimeout(()=> {
    setLoading(false);
  }, 500)
}
const handleError = () => {
  setErrorOpenModal(true);
  setLoading(true);
  setTimeout(()=> {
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
const reasonInfo = (projectName && typeof projectName === 'object')
  ? (projectName.name || projectName.projectName || '')
  : (typeof projectName === 'string' ? projectName : (description || ''));
const handleCreateNotification = async (ReferenceInfo,ReferenceInfoNumber) => {
  const data = {
    idInfo: ReferenceInfo,
    person:user.data.userName + ' Created ITEM PURCHASE ',
    reason:  'IP-' + String(ReferenceInfoNumber).padStart(6, '0') + ' For ' + reasonInfo,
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
    const activeLines = reason !== 'Other' ? (arrayItemRelated || []) : (items || []);
    return activeLines
      .map(line => ({ idRow: line.idRow, ...getLinePriceGuard(line) }))
      .filter(pg => pg.guarded && pg.blocked);
  }, [items, arrayItemRelated, reason, itemMasterById]);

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

  {/** loading End */}
  const [saving,setSaving] = useState('')
  const handleSubmit = async (e)=>{
    e.preventDefault();
    if (blockedPriceViolations.length > 0) return;
    if (saving === 'true') return;
    setSaving('true')
    const itemsWithoutData = arrayItemRelated.map(({ data, contentType, _id, ...rest }) => {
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
        itemName: nameStr
      };
      return item;
    });
    let currentItemPurchaseNumber = itemPurchaseNumber;

    try {
      const resItemOut = await axios.get(`${ENDPOINT_URL}/get-last-saved-itemPurchase`);
      const lastRecord = resItemOut.data?.data;
      const lastNum = lastRecord ? parseInt(lastRecord.itemPurchaseNumber || 0) : 0;
      
      if (lastNum >= currentItemPurchaseNumber) {
        if (lastNum === currentItemPurchaseNumber && 
            lastRecord.description === description && 
            lastRecord.total === total) {
          invalidateCache('/itemPurchase');
          const ReferenceInfo = lastRecord._id;
          const ReferenceInfoNumber = lastRecord.itemPurchaseNumber;
          await handleCreateNotification(ReferenceInfo, ReferenceInfoNumber);
          await handleUpdatePurchase();
          handleOpen();
          handleQty();
          return;
        } else {
          currentItemPurchaseNumber = lastNum + 1;
          setItemPurchaseNumber(currentItemPurchaseNumber);
        }
      }
    } catch (error) {
      console.error("Error verifying last record", error);
    }

    const cleanedProjectName = (reason === 'Other' || !projectName || Object.keys(projectName).length === 0 || (!projectName._id && !projectName.name && !projectName.projectName))
      ? null
      : projectName;

    const data = {
      itemPurchaseDate,
      itemPurchaseNumber: currentItemPurchaseNumber,
      manufacturer,status:"UnPaid",
      manufacturerNumber,manufacturerID,
      description,Create,totalUSD,total,totalFC,items:itemsWithoutData,reason,projectName: cleanedProjectName,note
    }
    try {
      const res = await axios.post(`${ENDPOINT_URL}/create-itemPurchase`, data);
      if (res) {
        invalidateCache('/item');
        invalidateCache('/itemPurchase');
        // Open Loading View
        const ReferenceInfo = res.data.data._id
        const ReferenceInfoNumber = res.data.data.itemPurchaseNumber
        await handleCreateNotification(ReferenceInfo, ReferenceInfoNumber)
        await handleUpdatePurchase()
        handleOpen();
        handleQty();
        //Update Item Qty
        //handleUpdateQty();
      } else {
        console.log('An Error as Occur');
      }
    } catch (error) {
      if (error) {
        notifyError("CRITICAL ERROR: " + (error.response?.data?.message || error.response?.data || error.message || String(error)));
        setSaving('')
        handleError();
      }
    }
  }
  const [sideBar, setSideBar] = React.useState(true);
  const toggleDrawer = () => {
    setSideBar(!sideBar);
  };
  const [search2,setSearch2] =useState('');
  const handleSearch2 = (e) => {
    const value = e.target.value
    setSearch2(value)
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

  const newArray2 = search2 !== '' ? items.filter((Item) => {
    const dName = getItemDisplayName(Item);
    const desc = Item.itemDescription || '';
    const newDesc = Item.newDescription || '';
    const s = search2.toLowerCase();
    return dName.toLowerCase().includes(s) || desc.toLowerCase().includes(s) || newDesc.toLowerCase().includes(s);
  }) : items;

    const tableRows = reason !== 'Other' ? newArray2.map((Item, i) => {
      const related = itemArray.find((row) => row.idRow === Item.idRow);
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
                  filterOptions={(x) => x} // Disable built-in filtering since we do it on server
                  PaperComponent={AutocompletePaper_1}
                  sx={{ width: '300px', backgroundColor: 'white' }}
                />
              </div>
            )
          }
        </td>
        <td>
          <TextField
            disabled
            name='need'
            value={related?.itemQty !== undefined ? related.itemQty : 0}
            size="small"
            sx={{ width: '100px', backgroundColor: 'white' }}
          />

        </td>
        <td>
            <TextField
              name='itemQty' id='itemQty'
              label='Qty'
              value={Item.itemQty}
              helperText={related ? (related.itemQty - related.itemBuy) : 0}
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
            sx={{ width: '100px', backgroundColor: 'white' }}
          />
          {renderPriceGuardControls(Item, pg)}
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
          <span>Total Cost USD: {(parseFloat(Item.totalAmountUSD) || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</span>
        </td>
        <td id='amountTotalInvoice'>{(parseFloat(Item.fcConvertToUsdTotal) || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</td>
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
                    filterOptions={(x) => x} // Disable built-in filtering since we do it on server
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
              sx={{ width: '100px', backgroundColor: 'white' }}
            />
            {renderPriceGuardControls(Item, pg)}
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
            <span>Total Cost USD: {(parseFloat(Item.totalAmountUSD) || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</span>
          </td>
          <td id='amountTotalInvoice'>{(parseFloat(Item.fcConvertToUsdTotal) || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</td>
          <td align="center" >
            <LightTooltip title="Delete" sx={{}}>
              <IconButton onClick={() => deleteItem(Item.idRow)} >
                <DeleteIcon style={{ cursor: 'pointer', color: 'red' }} />
              </IconButton>
            </LightTooltip>
            <BlackTooltip title="New-Row" placement="bottom">
              <span>
                <IconButton onClick={() => addItemRow(i)} disabled={reason === 'Project' || reason === 'Maintenance'}>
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

  const AutoPaper1 = useCallback(({children, ...other})=>(
                          <Box {...other} sx={{backgroundColor:'white', left:'0',marginTop:'10px'}}>
                              {children}
                              <div>
                                  <button onClick={(e)=>handleOpenOpenAutocomplete1(e)} disabled={user.data.role === 'User'} onMouseDown={(e)=>e.preventDefault()} className='btnCustomer7' style={{width:'100%'}}>
                                ADD NEW SUPPLIER
                              </button>
                              </div>
                            </Box>
                           ), [user?.data?.role]);

  return (
    <div className='Homeemployee'>

<Box sx={{ display: 'flex' }}>
                 <CssBaseline />
         <AppBar position="absolute" open={sideBar} sx={{backgroundColor:'#30368a'}}>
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
          <ArrowBack style={{color:'white'}} />
          </IconButton>
         <NotificationVIewInfo/>
            <MessageAdminView name={user.data.userName} role={user.data.role}/>
            <Typography sx={{marginLeft:'10px',marginRight:'10px'}}>{user.data.userName}</Typography>
            <IconButton color="inherit" onClick={handleLogout}>
            <Logout style={{color:'white'}} /> 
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
          <List sx={{height:'700px'}}>
          <SideMaintenance2/>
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
            width:'100%',
            height: '100vh',
            overflow: 'auto',
          }}
        >
          <Toolbar/>
   <Container maxWidth="none" sx={{ mt: 4}} >
 <div>
    <form onSubmit={handleSubmit}>
    <Grid container style={{alignItems:'center',padding:'15px'}} spacing={2} component={Paper}>
        <Grid item xs={6}>
        <LocalizationProvider dateAdapter={AdapterDayjs}>
                  <DemoContainer components={['DatePicker']}>
                    <DatePicker
                     required
                    name='itemPurchaseDate' 
                    label='Date'
                    value={dayjs(itemPurchaseDate)}
                    onChange={(date)=> setItemPurchaseDate(date)}
                    sx={{ width: '100%', backgroundColor:'white' }}
                    format='DD/MM/YYYY'       
               />
                  </DemoContainer>
                  </LocalizationProvider>
        </Grid>
        <Grid item xs={6}>
        <FormControl sx={{ width: '100%', backgroundColor:'white' }}>
                <InputLabel htmlFor="itemPurchaseNumber">Item Purchase Number</InputLabel>
                <OutlinedInput
                disabled
                type='number'
                id='itemPurchaseNumber'
                name='itemPurchaseNumber' 
                label='Item Purchase Number'
                value={'00'+itemPurchaseNumber}
                startAdornment={<InputAdornment position="start">IP</InputAdornment>}
                />
               </FormControl>
        </Grid>
        <Grid item xs={4}> 
        <Autocomplete
                  disableClearable
                       options={supplier}
                       getOptionLabel={(option)=>option.supplierName +' | ' + option.storeName}
                       renderOption={(props,option)=> (<Box {...props}> {option.supplierName} | {option.storeName} </Box>)}
                       onChange={(e,newValue)=> {handleChangeSupplier(newValue)}}
                       inputValue={inputValue3}
                       onInputChange={(event, newInputValue) => {
                         setInputValue3(newInputValue);
                       }}
                       filterOptions={(options,{inputValue})=>{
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
                        PaperComponent={AutoPaper1}
                       renderInput={(params) => <TextField {...params} label="Manufacturer" required/>}
                />
               </Grid>
        <Grid item xs={4}> 
               <TextField 
                  id='manufacturerNumber'
                  name='manufacturerNumber' 
                  label='Reference '
                  onChange={(e)=>setManufacturerNumber(e.target.value)}
                  sx={{ width: '100%', backgroundColor:'white' }}       
              />
               </Grid>
        <Grid item xs={4}> 
        <FormControl sx={{ width: '100%' }}>
                  <InputLabel id="reason">Reason</InputLabel>
                  <Select
                      required
                     id="reason"
                     value={reason !== undefined ?reason:''} 
                     onChange={(e)=>handleReason(e)}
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
                   disableClearable
                        options={projects}
                        getOptionLabel={(option) => option?.projectName || ''}
                        renderOption={(props, option) => {
                          const cust = option?.customerName?.customerName || (typeof option?.customerName === 'string' ? option.customerName : '') || '';
                          const proj = option?.projectName || '';
                          const desc = option?.description || '';
                          return (<Box {...props}> {cust} | {proj} | {desc}</Box>);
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
                            return cust.includes(q) || proj.includes(q) || desc.includes(q);
                          });
                        }}
                        renderInput={(params) => <TextField {...params} label="Project Name" required/>}
                 />
                 )
                }
                {
                 reason === 'Maintenance' && (
                   <Autocomplete       
                                  options={maintenance}
                                  getOptionLabel={(option) => option?.serviceName || ''}
                                  renderOption={(props, option) => {
                                    const cust = option?.customerName?.customerName || (typeof option?.customerName === 'string' ? option.customerName : '') || '';
                                    const serv = option?.serviceName || '';
                                    return (<Box {...props}> {cust} | {serv}</Box>);
                                  }}
                                  renderInput={(params) => <TextField {...params} label="Maintenance Number"/>}
                                  onChange={(e, newValue) => handleChangeService(newValue ? newValue : '')}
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
                                  sx={{  width: '100%', backgroundColor:'white' }} 
                                />
                 )
                }
                {
                 reason === 'Invoice' && (
                   <Autocomplete       
                   options={invoice}
                   getOptionLabel={(option) => {
                     const cust = option?.customerName?.customerName || (typeof option?.customerName === 'string' ? option.customerName : '') || '';
                     const invNum = option?.invoiceNumber !== undefined ? String(option.invoiceNumber).padStart(6, '0') : '';
                     return (cust ? `${cust}/INV-${invNum}` : `INV-${invNum}`);
                   }}
                   renderOption={(props, option) => {
                     const cust = option?.customerName?.customerName || (typeof option?.customerName === 'string' ? option.customerName : '') || '';
                     const invNum = option?.invoiceNumber !== undefined ? String(option.invoiceNumber).padStart(6, '0') : '';
                     return (
                       <Box {...props}>
                         {cust ? `${cust}/INV-${invNum}` : `INV-${invNum}`}
                       </Box>
                     );
                   }}
                   renderInput={(params) => <TextField {...params} label="Invoice"/>}
                    onChange={(e, newValue) => handleChangeInvoice(newValue ? newValue : '')}
                    sx={{  width: '100%', backgroundColor:'white' }} 
                                />
                 )
                }
               {
                reason === 'Other' && ( <TextField 
                 id='description'
                 name='description' 
                 label='Description'
                 value={description}
                 onChange={(e) => {
      const target = e.target;
      const start = target && typeof target.selectionStart === 'number' ? target.selectionStart : null;
      const end = target && typeof target.selectionEnd === 'number' ? target.selectionEnd : null;
      setDescription(target.value.toUpperCase());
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
                 sx={{ width: '100%', backgroundColor:'white' }}       
             />)
               }
               </Grid>
               <Grid item xs={12}>
                 <div style={{ display: 'flex', justifyContent: 'flex-end', paddingRight: '20px' }}>
                   <FormControlLabel control={<Checkbox checked={CheckTvA} onChange={(e) => setCheckTvA(e.target.checked)} />} label="TVA (16%)" />
                 </div>
               </Grid>
               <Grid item xs={12}>
                <div>
                <div style={{position:'fixed',zIndex:1,float:'right',right:'-6px'}}>
             <BlackTooltip title="Add" placement="bottom">
              <span>
            <IconButton onClick={addItem} disabled={reason === 'Project' || reason === 'Maintenance'}>
              <Add className='btn1' style={{ fontSize: '40px' }} />
            </IconButton>
            {
              reason === 'Other' && (
                <section>
                  <BlackTooltip title="ITEM LIST" placement="left">
                    <IconButton onClick={toggleShop}>
                      <SearchIcon className='btn1' style={{ backgroundColor: '#202a5a', fontSize: '40px' }} />
                    </IconButton>
                  </BlackTooltip>
                </section>
              )
            }
            </span>
          </BlackTooltip>
          </div>
          <TableContainer sx={{marginLeft:'-15px'}}>
          {
                reason === 'Project' &&(
                  <>
                  <section style={{position:'relative', float:'right', padding:'10px'}}>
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
                          <th>Qty Need</th>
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
            sx={{ width: '150px', backgroundColor:'white' }}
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
            sx={{ width: '120px', backgroundColor:'white' }}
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
            sx={{ width: '120px', backgroundColor:'white' }}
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
                reason === 'Maintenance' &&(
                  <>
                  <section style={{position:'relative', float:'right', padding:'10px'}}>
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
                          <th>Qty Need</th>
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
            sx={{ width: '150px', backgroundColor:'white' }}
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
            sx={{ width: '120px', backgroundColor:'white' }}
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
            sx={{ width: '120px', backgroundColor:'white' }}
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
                reason === 'Invoice' &&(
                  <>
                  <section style={{position:'relative', float:'right', padding:'10px'}}>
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
                          <th>Qty Need</th>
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
            sx={{ width: '150px', backgroundColor:'white' }}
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
            sx={{ width: '120px', backgroundColor:'white' }}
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
            sx={{ width: '120px', backgroundColor:'white' }}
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
            reason === 'Other' &&(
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
            sx={{ width: '150px', backgroundColor:'white' }}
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
            sx={{ width: '120px', backgroundColor:'white' }}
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
            sx={{ width: '120px', backgroundColor:'white' }}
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
                  onChange={(e)=>setNote(e.target.value)}
                  sx={{ width: '60%', backgroundColor:'white' }}       
              />
    </Grid>
              <Grid item xs={12}>
                {blockedPriceViolations.length > 0 && (
                  <Alert severity="error" sx={{ mb: 1.5, fontWeight: 600 }}>
                    Cannot save: {blockedPriceViolations.map(v => v.message).join(' | ')}. Adjust the purchase cost or enter a New Selling Price ($) above cost.
                  </Alert>
                )}
              {
        saving !== 'true' ? (
          <button
            type='submit'
            className='btnCustomer6'
            disabled={blockedPriceViolations.length > 0}
            style={{ width: '100%', opacity: blockedPriceViolations.length > 0 ? 0.5 : 1, cursor: blockedPriceViolations.length > 0 ? 'not-allowed' : 'pointer' }}
          >
            Save
          </button>
        ) : <p className='btnCustomer6' style={{width:'100%', textAlign:'center'}}>Saving...</p>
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
        <IconButton onClick={handleCloseBack} style={{ position:'relative', float:'right'}}> 
                      <Close style={{color:'#202a5a'}}/>
        </IconButton>
        </BlackTooltip>  
        <Grid container sx={{alignItems:'center',padding:'15px'}} spacing={2}>
          <Grid item xs={12} sx={{textAlign:'center'}}>
           <Typography>Do you want to stop creating customer ? </Typography>
           <p><span className="txt2" style={{color:'red'}}>Note :</span> <span className="txt2"> If you stop creating without saving, all your changes will be lost</span></p>
          </Grid> 
          <br/>
          <Grid item xs={6}>
          <button type='submit' onClick={() => navigate('/ItemPurchaseViewAdmin')} className='btnCustomer' style={{width: '100%'}}>Yes</button>
          </Grid>
          <Grid item xs={6}>
          <button type='submit' onClick={handleCloseBack} className='btnCustomer' style={{width: '100%'}}>No</button>
          </Grid>
        </Grid> 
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
        <IconButton onClick={handleCloseOpenAutocomplete1} style={{ position:'relative', float:'right'}}> 
                      <Close style={{color:'#202a5a'}}/>
        </IconButton>
        </BlackTooltip>
        <br/>
        <div style={{height:'600px', padding:'20px',overflow:'hidden',overflowY:'scroll'}}>
            <SupplierForm2 onCreateOption={handleCreateCustomer} onClose={handleCloseOpenAutocomplete1}/>  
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
        <IconButton onClick={handleCloseOpenAutocomplete2} style={{ position:'relative', float:'right'}}> 
                      <Close style={{color:'#202a5a'}}/>
        </IconButton>
        </BlackTooltip>
        <br/>
        <div style={{height:'600px', padding:'20px',overflow:'hidden',overflowY:'scroll'}}>
            <ItemFormView2 onCreateOption={handleCreateItem} onClose={handleCloseOpenAutocomplete2}/>  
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
              {loading?(<Loader/>
                ):(
              <div style={{justifyContent:'center',textAlign:'center'}}>
                  <p><CheckCircleIcon style={{color:'green',height:'40px', width:'40px'}}/></p>
                  <h2> Data Saved successfully</h2>
                  <div style={{display:'flex', gap:'60px',justifyContent:'center'}}>
              <button onClick={()=> handleDecision('stay')} className='btnCustomer'>
                Add New
              </button>
              <button onClick={()=> handleDecision('previous')} className='btnCustomer'>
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
              {loading?(<Loader/>
                ):(
                  <div style={{justifyContent:'center',textAlign:'center'}}>
                  <p><CancelIcon style={{color:'red',height:'40px', width:'40px'}}/></p>
                  <h2 style={{color:'red'}}>Saving Failed</h2>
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
              {loading?(<Loader/>
                ):(
              <div style={{justifyContent:'center',textAlign:'center'}}>
                  <p><CheckCircleIcon style={{color:'green',height:'40px', width:'40px'}}/></p>
                  <h2> Data Saved successfully</h2>
                  <div style={{display:'flex', gap:'60px',justifyContent:'center'}}>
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
                          onClick={() => handleAddToItemPurchase(item)}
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

export default ItemPurchaseViewForm
