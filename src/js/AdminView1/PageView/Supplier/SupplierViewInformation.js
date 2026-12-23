import React, { useEffect, useState, useRef } from 'react'
import '../Chartview.css'
import SideMaintenance from '../../../component/SideMaintenance';
import SearchIcon from '@mui/icons-material/Search';
import AccountCircleIcon from '@mui/icons-material/AccountCircle';
import NotificationsNoneIcon from '@mui/icons-material/NotificationsNone';
import {   MenuItem, Grid, IconButton, Paper, TextField, FormControl, InputLabel, Select, Typography, styled, FormLabel, RadioGroup, FormControlLabel, Radio, Input, OutlinedInput, InputAdornment, Modal, Backdrop, Fade, Box, Autocomplete, Button, Menu, Divider, Tab, Card, CardContent, Table, TableBody, TableHead, TableCell, TableRow, TableContainer, Collapse, Avatar  } from '@mui/material'
import Tooltip, { tooltipClasses } from '@mui/material/Tooltip';
import MuiAppBar from '@mui/material/AppBar';
import Toolbar from '@mui/material/Toolbar';
import CssBaseline from '@mui/material/CssBaseline';
import MuiDrawer from '@mui/material/Drawer';
import List from '@mui/material/List';
import Badge from '@mui/material/Badge';
import Container from '@mui/material/Container';
import Link from '@mui/material/Link';
import MenuIcon from '@mui/icons-material/Menu';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import NotificationsIcon from '@mui/icons-material/Notifications';
import VisibilityIcon from '@mui/icons-material/Visibility';
import EditIcon from '@mui/icons-material/Edit';
import axios from 'axios';
import { cachedGet } from '../../../utils/apiCache';
import { getPurchaseReasonDisplay } from '../../../utils/formatUtils';
import { ENDPOINT_URL } from '../../../apiConfig';
import { useNavigate, useParams } from 'react-router-dom';
import { NavLink } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { logOut, selectCurrentUser, setUser } from '../../../features/auth/authSlice';
import Logout from '../../../component/NetworkLogoutIcon';
import { v4 } from 'uuid';
import Loader from '../../../component/Loader';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CancelIcon from '@mui/icons-material/Cancel';
import { KeyboardArrowUp, RemoveCircleOutline, Sync } from '@mui/icons-material';
import dayjs from 'dayjs';
import Close from '@mui/icons-material/Close';
import ArrowBack from '@mui/icons-material/ArrowBack';
import KeyboardArrowDown from '@mui/icons-material/KeyboardArrowDown';
import { TabContext, TabList, TabPanel } from '@mui/lab';
import { PieChart, pieArcLabelClasses } from '@mui/x-charts/PieChart';
import { useDrawingArea } from '@mui/x-charts/hooks';
import MessageAdminView from '../../MessageAdminView';
import { FileCopy } from '@mui/icons-material';
import NotificationVIewInfo from '../../NotificationVIewInfo';

import DeleteIcon from '@mui/icons-material/Delete';
import { DatePicker, LocalizationProvider } from '@mui/x-date-pickers';
import { DemoContainer } from '@mui/x-date-pickers/internals/demo';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import SupplierName from './SupplierName';
import ShoppingCartOutlinedIcon from '@mui/icons-material/ShoppingCartOutlined';

import ItemThumbnail from '../../../component/ItemThumbnail';
import ReactToPrint, { useReactToPrint } from 'react-to-print';
import LocalPrintshop from '@mui/icons-material/LocalPrintshop';
import Explicit from '@mui/icons-material/Explicit';
import ExcelJS from 'exceljs';
import { saveAs } from 'file-saver';
import { useIsMobile } from '../../../utils/isMobile';
import PrintHeader from '../../../component/PrintHeader';
import PrintFooter from '../../../component/PrintFooter';

const palette = ['blue', 'red', 'orange'];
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
const size = {
  width: 400,
  height: 200,
};

const StyledText = styled('text')(({ theme }) => ({
  fill: theme.palette.text.primary,
  textAnchor: 'middle',
  dominantBaseline: 'central',
  fontSize: 15,
}));
function PieCenterLabel({ children }) {
  const { width, height, left, top } = useDrawingArea();
  return (
    <StyledText x={left + width / 2} y={top + height / 2}>
      {children}
    </StyledText>
  );
}
function SupplierViewInformation() {
  let { id } = useParams();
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
          dispatch(setUser({ userName: Name, role: Role }));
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

  const [loadingData, setLoadingData] = useState(true);
  const [item, SetItems] = useState([]);
  const [StoreName, SetStore] = useState("");
  const apiUrl = `${ENDPOINT_URL}/Supplier`;
  useEffect(() => {
    const fetchItem = async () => {
      try {
        const res = await axios.get(apiUrl)
        SetItems(res.data?.data?.filter(row => row._id === id))
        res.data?.data?.filter(row => row._id === id).map((row) => SetStore(row.storeName))
        setLoadingData(false)
      } catch (error) {
        console.error('Error fetching data:', error);
        setLoadingData(false)
      }
    }
    fetchItem()
  }, [id])

  const [itemInformation, setItemInformation] = useState([]);

  useEffect(() => {
    const fetchItemCatalog = async () => {
      try {
        const res = await cachedGet(`${ENDPOINT_URL}/item-Information?summary=true&limit=10000`);
        const list = Array.isArray(res.data?.itemI) ? res.data.itemI : (Array.isArray(res.data?.data) ? res.data.data : (Array.isArray(res.data) ? res.data : []));
        setItemInformation(list);
      } catch (err) {
        console.error('Error fetching item catalog:', err);
      }
    };
    fetchItemCatalog();
  }, []);

  const getItemDisplayName = (it) => {
    if (!it) return '';
    // 1. Direct object name properties
    if (it.itemName && typeof it.itemName === 'object') {
      if (it.itemName.itemName && typeof it.itemName.itemName === 'string' && it.itemName.itemName.trim() !== '') {
        return it.itemName.itemName.trim();
      }
      if (it.itemName.name && typeof it.itemName.name === 'string' && it.itemName.name.trim() !== '') {
        return it.itemName.name.trim();
      }
      if (it.itemName._id) {
        const found = (itemInformation || []).find(x => String(x._id) === String(it.itemName._id));
        if (found && found.itemName) return found.itemName.trim();
      }
    }
    // 2. Direct string (could be item name or item _id)
    if (typeof it.itemName === 'string' && it.itemName.trim() !== '') {
      const found = (itemInformation || []).find(x => String(x._id) === String(it.itemName.trim()));
      if (found && found.itemName) return found.itemName.trim();
      if (!/^[0-9a-fA-F]{24}$/.test(it.itemName.trim())) {
        return it.itemName.trim();
      }
    }
    // 3. Match by row _id or itemId
    if (it.itemId) {
      const found = (itemInformation || []).find(x => String(x._id) === String(it.itemId));
      if (found && found.itemName) return found.itemName.trim();
    }
    if (it._id) {
      const found = (itemInformation || []).find(x => String(x._id) === String(it._id));
      if (found && found.itemName) return found.itemName.trim();
    }
    // 4. Fallback to newDescription
    if (typeof it.newDescription === 'string' && it.newDescription.trim() !== '') {
      return it.newDescription.trim();
    }
    return '';
  };

  const getItemId = (it) => {
    if (!it) return null;
    if (it.itemName && typeof it.itemName === 'object' && it.itemName._id) return String(it.itemName._id);
    if (it.itemId) return String(it.itemId);
    if (typeof it.itemName === 'string') {
      const trimmed = it.itemName.trim();
      if (/^[0-9a-fA-F]{24}$/.test(trimmed)) return trimmed;
      const found = (itemInformation || []).find(x => x.itemName && x.itemName.trim().toLowerCase() === trimmed.toLowerCase());
      if (found) return String(found._id);
    }
    if (it._id && (itemInformation || []).some(x => String(x._id) === String(it._id))) return String(it._id);
    return null;
  };

  const isMatchingSupplier = (ip) => {
    if (!ip) return false;
    const currentSupplier = item && item.length > 0 ? item[0] : null;
    
    // 1. Direct ID match (authoritative)
    if (ip.manufacturerID && (String(ip.manufacturerID) === String(id) || (currentSupplier && String(ip.manufacturerID) === String(currentSupplier._id)))) {
      return true;
    }

    if (!currentSupplier) return false;

    // 2. Strict / flexible match on storeName or supplierName
    const mName = (ip.manufacturer || '').trim().toLowerCase();
    const sStore = (currentSupplier.storeName || '').trim().toLowerCase();
    const sName = (currentSupplier.supplierName || '').trim().toLowerCase();

    if (sStore && (mName === sStore || (mName.length > 3 && (mName.includes(sStore) || sStore.includes(mName))))) return true;
    if (sName && sName !== '.' && (mName === sName || (mName.length > 3 && (mName.includes(sName) || sName.includes(mName))))) return true;

    return false;
  };

  const [itemPurchase, setItemPurchase] = useState([]);
  const [supplierReturns, setSupplierReturns] = useState([]);
  const [projectsList, setProjectsList] = useState([]);

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        const res = await cachedGet(`${ENDPOINT_URL}/projects?summary=true`);
        if (res.data && Array.isArray(res.data.data)) {
          setProjectsList(res.data.data);
        }
      } catch (err) {
        console.error('Error fetching projects:', err);
      }
    };
    fetchProjects();
  }, []);

  const formatPurchaseReason = (p) => {
    if (!p) return 'Item Purchase';
    const rawReason = p.reason || '';
    let nameStr = String(p.projectName?.name || p.description || rawReason || 'Item Purchase');

    // If reason is Project, ensure Project Number (P-000xxx) is included
    if (rawReason === 'Project' || (!nameStr.startsWith('P-') && !nameStr.startsWith('INV-') && !nameStr.startsWith('M-') && !nameStr.startsWith('PUR-') && p.projectName?._id)) {
      const foundProject = projectsList.find(proj => 
        proj._id === p.projectName?._id || 
        (proj.projectName && typeof proj.projectName === 'string' && nameStr.toLowerCase().includes(proj.projectName.toLowerCase())) ||
        (proj.customerName?.customerName && typeof proj.customerName.customerName === 'string' && nameStr.toLowerCase().includes(proj.customerName.customerName.toLowerCase()))
      );
      if (foundProject && foundProject.projectNumber !== undefined) {
        const pNum = `P-${String(foundProject.projectNumber).padStart(6, '0')}`;
        if (!nameStr.includes(pNum)) {
          const client = foundProject.customerName?.customerName;
          const pTitle = foundProject.projectName;
          nameStr = client && pTitle ? `${pNum} / ${client} - ${pTitle}` : `${pNum} / ${pTitle || client || nameStr}`;
        }
      }
    }
    return nameStr;
  };

  const formatStatementDetails = (p) => {
    if (!p) return '';
    const reasonStr = formatPurchaseReason(p);
    const ref = (p.manufacturerNumber || '').trim();
    if (ref) {
      return `${reasonStr} (Ref: ${ref})`;
    }
    return reasonStr;
  };

  useEffect(() => {
    setItemPurchase([]);
    setSupplierReturns([]);
    const handleFetch = async () => {
      if (!item || item.length === 0) return;
      const currentSupplier = item[0];
      const supplierStore = currentSupplier?.storeName || StoreName || '';
      const supplierShort = currentSupplier?.supplierName || '';
      try {
        const [resItemPurchase, resSupplierReturns] = await Promise.all([
          axios.get(
            `${ENDPOINT_URL}/itemPurchase?summary=true&supplierId=${id}&supplierName=${encodeURIComponent(supplierStore)}&shortName=${encodeURIComponent(supplierShort)}`
          ),
          axios.get(
            `${ENDPOINT_URL}/itemReturn?reason=${encodeURIComponent('Supplier Return')}&supplierId=${encodeURIComponent(id)}&supplierName=${encodeURIComponent(supplierStore)}`
          ).catch(() => ({ data: { data: [] } }))
        ]);
        const formatDate = Array.isArray(resItemPurchase.data?.data) ? resItemPurchase.data.data : [];
        const filteredData = formatDate.filter(data => isMatchingSupplier(data));
        setItemPurchase(filteredData.reverse());
        const rawSupReturns = Array.isArray(resSupplierReturns.data?.data) ? resSupplierReturns.data.data : [];
        setSupplierReturns(rawSupReturns);
      } catch (error) {
        console.error('Error fetching data:', error);
      }
    };
    handleFetch();
  }, [item, id]);

  const handleLogout = () => {
    localStorage.removeItem('user');
    dispatch(logOut());
    navigate('/')
  }

  const componentRef = useRef(null);
  const handlePrint = useReactToPrint({
    content: () => componentRef.current,
    pageStyle: `@page { size: A4 portrait; margin: 8mm 10mm 10mm 10mm; } @media print { body { -webkit-print-color-adjust: exact; print-color-adjust: exact; } }`,
    onAfterPrint: () => {
      setAnchorEl(null);
    }
  });

  const [anchorEl, setAnchorEl] = React.useState(null);
  const open = Boolean(anchorEl);
  const handleClick = (event) => {
    setAnchorEl(event.currentTarget);
  };
  const handleCloseMenu = () => {
    setAnchorEl(null);
  };

  const [show, setShow] = useState(1);
  const handleShow = (e) => {
    setShow(e);
    setAnchorEl(null);
  }

  const [reason, setReason] = useState("");
  const [Comments1, setComments] = useState([]);
  const [notification, setNotification] = useState([]);
  useEffect(() => {
    const fetchComment = async () => {
      try {
        const res = await axios.get(`${ENDPOINT_URL}/comment`)
        const resp = res.data?.data?.filter((row) => row.CommentInfo.idInfo === id)
        setComments(resp.reverse())
        const safeId = id && id !== 'null' && id !== 'undefined' ? id : '';
        const resNotification = safeId
          ? await axios.get(`${ENDPOINT_URL}/notification?idInfo=${encodeURIComponent(safeId)}`)
          : { data: { data: [] } };
        setNotification(Array.isArray(resNotification.data?.data) ? resNotification.data.data : [])
      } catch (error) {
        console.error('Error fetching data:', error);
      }
    }
    fetchComment()
  }, [id])

  const CommentInfo =
  {
    idInfo: id,
    person: user.data.userName,
    reason
  }

  {/** Loading Start */ }

  const [loading, setLoading] = useState(false);
  const [loadingOpenModal, setLoadingOpenModal] = useState(false);
  const [ErrorOpenModal, setErrorOpenModal] = useState(false);
  const [loadingOpenModalPicture, setLoadingOpenModalPicture] = useState(false);
  const [loadingOpenModalDelete, setLoadingOpenModalDelete] = useState(false);
  const handleOpen = () => {

    setLoadingOpenModal(true);
    setLoading(true);

    setTimeout(() => {
      setLoading(false);
    }, 500)

  }
  const handleOpenPicture = () => {
    setLoadingOpenModalPicture(true);
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
    }, 500)
  }
  const handleOpenDelete = () => {
    setLoadingOpenModalDelete(true);
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
    }, 500)
  }
  const handleClosePicture = () => {
    window.location.reload();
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
  }
  const handleCloseError = () => {
    setErrorOpenModal(false);
  }
  {/** Loading End */ }
  const dateComment = dayjs(Date.now());
  const handleSubmitEdit = async (e) => {
    e.preventDefault();
    const data = {
      CommentInfo,
      dateComment
    };
    try {
      const res = await axios.post(`${ENDPOINT_URL}/create-comment/`, data)
      if (res) {
        setReason("");
        handleOpen();
        const newData = res.data.data
        setComments([newData, ...Comments1])
      }
    } catch (error) {
      if (error) {
        handleError();
      }
    }
  }
  const [value3, setValue3] = React.useState('1');
  useEffect(() => {
    const result = localStorage.getItem('TabSupplierView')
    if (result) {
      setValue3(result)
    }
  })
  const handleChange3 = (event, newValue) => {
    const changeValue = newValue
    setValue3(changeValue);
    localStorage.setItem('TabSupplierView', changeValue)
  };


  const [search, setSearch] = useState('');
  const [search4, setSearch4] = useState('');
  const [expandedItemGroups, setExpandedItemGroups] = useState({});
  const toggleItemGroup = (groupKey) => {
    setExpandedItemGroups((prev) => ({ ...prev, [groupKey]: !prev[groupKey] }));
  };

  useEffect(() => {
    const result = null; // localStorage.getItem('QuickFilterItemPurchaseItemSupplier-Summary')
    if (result) {
      setSearch(result)
    }
  })

  const handleSearch = (e) => {
    const value = e.target.value
    setSearch(value)
//     localStorage.setItem('QuickFilterItemPurchaseItemSupplier-Summary', value)
  }
  const newArray = search !== '' ? itemPurchase.filter((row) =>
    (row.itemPurchaseNumber !== undefined && row.itemPurchaseNumber !== null ? row.itemPurchaseNumber.toString().includes(search) : false) ||
    (row.description ? row.description.toLowerCase().includes(search.toLowerCase()) : false) ||
    ((typeof row.projectName === 'object' ? (row.projectName?.projectName || row.projectName?.name || '') : (row.projectName || '')).toLowerCase().includes(search.toLowerCase())) ||
    (row.manufacturer ? row.manufacturer.toLowerCase().includes(search.toLowerCase()) : false) ||
    (row.manufacturerNumber ? row.manufacturerNumber.toLowerCase().includes(search.toLowerCase()) : false) ||
    (row.items && Array.isArray(row.items) && row.items.some((Item) => {
      const name = typeof Item.itemName === 'string' ? Item.itemName : Item.itemName?.itemName;
      return (name ? name.toLowerCase().includes(search.toLowerCase()) : false) ||
             (Item.itemDescription ? Item.itemDescription.toLowerCase().includes(search.toLowerCase()) : false) ||
             (Item.newDescription ? Item.newDescription.toLowerCase().includes(search.toLowerCase()) : false);
    })) ||
    (row.itemPurchaseDate && dayjs(row.itemPurchaseDate).format('DD/MM/YYYY').includes(search))
  ) : itemPurchase


  const [sideBar, setSideBar] = React.useState(true);
  const toggleDrawer = () => {
    setSideBar(!sideBar);
  };
  const [openView, setOpenView] = useState(false);
  const [idView, setIdView] = useState(null);
  const [itemPurchaseView, setItemPurchaseView] = useState(null)
  const handleOpenView = (id) => {
    setOpenView(true);
    setIdView(id)
  }
  const handleCloseView = () => {
    setOpenView(false);
    setIdView(null);
    setItemPurchaseView(null);
  };
  useEffect(() => {
    const fetchData2 = async () => {
      if (idView !== null) {
        try {
          const res = await axios.get(`${ENDPOINT_URL}/get-itemPurchase/${idView}`)
          setItemPurchaseView(res.data.data)
        } catch (error) {
          console.log(error)
        }
      }
    }
    fetchData2()
  }, [idView])

  const newArray1 = search !== '' ? itemPurchase.filter((row) =>
    (row.itemPurchaseNumber !== undefined && row.itemPurchaseNumber !== null ? row.itemPurchaseNumber.toString().includes(search) : false) ||
    (row.status ? row.status.toLowerCase().includes(search.toLowerCase()) : false) ||
    (row.description ? row.description.toLowerCase().includes(search.toLowerCase()) : false) ||
    ((typeof row.projectName === 'object' ? (row.projectName?.projectName || row.projectName?.name || '') : (row.projectName || '')).toLowerCase().includes(search.toLowerCase())) ||
    (row.manufacturer ? row.manufacturer.toLowerCase().includes(search.toLowerCase()) : false) ||
    (row.manufacturerNumber ? row.manufacturerNumber.toLowerCase().includes(search.toLowerCase()) : false) ||
    (row.items && Array.isArray(row.items) && row.items.some((Item) => {
      const name = getItemDisplayName(Item);
      return (name ? name.toLowerCase().includes(search.toLowerCase()) : false) ||
             (Item.itemDescription ? Item.itemDescription.toLowerCase().includes(search.toLowerCase()) : false) ||
             (Item.newDescription ? Item.newDescription.toLowerCase().includes(search.toLowerCase()) : false);
    })) ||
    (row.itemPurchaseDate && dayjs(row.itemPurchaseDate).format('DD/MM/YYYY').includes(search))
  ) : itemPurchase

  const relatedItemPurchases = itemPurchase.length > 0 ? itemPurchase.reduce((acc, row) => {
    (row.items || []).filter((item) => parseFloat(item.itemQty) >= 0).forEach((item) => {
      const ItemName = getItemDisplayName(item);
      const Id = getItemId(item);
      const description = item.itemDescription;
      if (ItemName && !acc[ItemName]) {
        acc[ItemName] = { ItemName, Id, description, total: 0 }
      }
    });
    return acc
  }, {}) : null

  const relatedItemPurchases2 = []
  itemPurchase.filter((Item) => isMatchingSupplier(Item)).map((Item) => (Item.items || []).filter((item) => parseFloat(item.itemQty) >= 0 || Boolean(item.newDescription && String(item.newDescription).trim() !== '')).map((row) => {
    const ipRef = Item.itemPurchaseNumber !== undefined && Item.itemPurchaseNumber !== null && String(Item.itemPurchaseNumber).trim() !== ''
      ? 'IP-' + String(Item.itemPurchaseNumber).padStart(6, '0')
      : (Item.manufacturerNumber || '');
    relatedItemPurchases2.push({
      ...row,
      date: Item.itemPurchaseDate,
      ipId: Item._id,
      ipNumber: Item.itemPurchaseNumber,
      ipRef,
      manufacturerNumber: Item.manufacturerNumber || ''
    });
  }))

  const newArray2 = search4 !== '' ? relatedItemPurchases2.filter((row) => {
    const dName = getItemDisplayName(row);
    const desc = row.itemDescription || '';
    const newDesc = row.newDescription || '';
    const dateStr = row.date ? dayjs(row.date).format('DD/MM/YYYY') : '';
    const ipRefStr = String(row.ipRef || '').toLowerCase();
    const s = search4.toLowerCase();
    return dName.toLowerCase().includes(s) ||
           desc.toLowerCase().includes(s) ||
           newDesc.toLowerCase().includes(s) ||
           ipRefStr.includes(s) ||
           dateStr.includes(search4);
  }) : relatedItemPurchases2;

  // Rule 195: Group ITEM-SUMMARY entries by catalog itemName._id (fallback: normalized name + description/model)
  const groupedItemSummary = (() => {
    const round2 = (v) => Math.round(((Number(v) || 0) + Number.EPSILON) * 100) / 100;
    const normKey = (v) => String(v || '').trim().toLowerCase().replace(/\s+/g, ' ');
    const groupMap = new Map();

    (newArray2 || []).forEach((entry) => {
      const dName = getItemDisplayName(entry) || entry.newDescription || '';
      const iId = getItemId(entry);
      const cleanId = iId && String(iId).trim() && String(iId).trim() !== 'null' && String(iId).trim() !== 'undefined'
        ? String(iId).trim()
        : '';
      const groupKey = cleanId
        ? `id:${cleanId}`
        : `name:${normKey(dName)}|desc:${normKey(entry.itemDescription || '')}`;

      if (!groupMap.has(groupKey)) {
        const catalogItem = (itemInformation || []).find((x) => (cleanId && x._id === cleanId) || (x.itemName && dName && x.itemName === dName));
        const unitStr = catalogItem?.unit ? String(catalogItem.unit).toUpperCase() : '';
        groupMap.set(groupKey, {
          groupKey,
          itemId: cleanId,
          displayName: dName || '—',
          itemDescription: entry.itemDescription || '',
          data: entry.data,
          contentType: entry.contentType,
          unitStr,
          entries: []
        });
      }
      const grp = groupMap.get(groupKey);
      if (!grp.itemDescription && entry.itemDescription) grp.itemDescription = entry.itemDescription;
      if (!grp.data && entry.data) {
        grp.data = entry.data;
        grp.contentType = entry.contentType;
      }
      grp.entries.push(entry);
    });

    // Rule 204: Map supplier returns by item groupKey so ITEM-SUMMARY shows net qty & returned qty
    const returnedByGroupKey = new Map();
    (supplierReturns || []).forEach((ret) => {
      (Array.isArray(ret?.itemsQtyArray) ? ret.itemsQtyArray : []).forEach((line) => {
        const q = parseFloat(line?.newItemOut) || 0;
        if (q <= 0) return;
        const dName = getItemDisplayName(line) || line.newDescription || '';
        const iId = getItemId(line);
        const cleanId = iId && String(iId).trim() && String(iId).trim() !== 'null' && String(iId).trim() !== 'undefined'
          ? String(iId).trim()
          : '';
        const gKey = cleanId
          ? `id:${cleanId}`
          : `name:${normKey(dName)}|desc:${normKey(line.itemDescription || '')}`;
        const prev = returnedByGroupKey.get(gKey) || { qty: 0, usd: 0, fc: 0 };
        prev.qty = round2(prev.qty + q);
        prev.usd = round2(prev.usd + (parseFloat(line.returnTotalUSD !== undefined ? line.returnTotalUSD : line.returnAmountUSD) || 0));
        prev.fc = round2(prev.fc + (parseFloat(line.returnAmountFC) || 0));
        returnedByGroupKey.set(gKey, prev);
      });
    });

    return Array.from(groupMap.values()).map((grp) => {
      const sortedEntries = grp.entries.slice().sort((a, b) => {
        const ta = a.date ? new Date(a.date).getTime() : 0;
        const tb = b.date ? new Date(b.date).getTime() : 0;
        return (isNaN(tb) ? 0 : tb) - (isNaN(ta) ? 0 : ta);
      });
      const totalQty = round2(sortedEntries.reduce((s, e) => s + (parseFloat(e.itemQty) || 0), 0));
      const totalAmountFC = round2(sortedEntries.reduce((s, e) => s + (parseFloat(e.totalAmountFC) || 0), 0));
      const totalAmountUSD = round2(sortedEntries.reduce((s, e) => s + (parseFloat(e.totalAmount) || 0), 0));
      const totalConvertedUSD = round2(sortedEntries.reduce((s, e) => s + (e.fcConvertToUsdTotal !== undefined ? (parseFloat(e.fcConvertToUsdTotal) || 0) : (parseFloat(e.totalAmount) || 0)), 0));
      const retStats = returnedByGroupKey.get(grp.groupKey) || { qty: 0, usd: 0, fc: 0 };
      const returnedQty = retStats.qty;
      const returnedUSD = retStats.usd;
      const netQty = Math.max(0, round2(totalQty - returnedQty));
      const netConvertedUSD = Math.max(0, round2(totalConvertedUSD - returnedUSD));
      const latestPrice = parseFloat(sortedEntries[0]?.itemRate || 0);
      const weightedAvgPrice = totalQty > 0 ? round2(totalConvertedUSD / totalQty) : latestPrice;
      return {
        ...grp,
        entries: sortedEntries,
        entryCount: sortedEntries.length,
        totalQty,
        returnedQty,
        returnedUSD,
        netQty,
        netConvertedUSD,
        latestPrice,
        avgPrice: weightedAvgPrice,
        totalAmountFC,
        totalAmountUSD,
        totalConvertedUSD
      };
    });
  })();

  function Row(props) {
    const { row, index, filterPaid } = props;
    const [open, setOpen] = React.useState(false);

    const totalVal = row.totalUSD !== undefined ? row.totalUSD : row.total || 0;
    const returnedVal = parseFloat(row.returnedAmountUSD || 0);
    const netTotalVal = Math.max(0, totalVal - returnedVal);
    const paidVal = (row.payments || []).reduce((sum, p) => sum + (p.totalUSD || (parseFloat(p.amount || 0) + (parseFloat(p.amountFC || 0) / parseFloat(p.rate || 1)))), 0);
    const unpaidVal = Math.max(0, netTotalVal - paidVal);

    let displayTotal = netTotalVal;
    if (row.status?.toLowerCase() === 'partially-paid') {
      if (filterPaid === 'paid') {
        displayTotal = paidVal;
      } else if (filterPaid === 'unpaid') {
        displayTotal = unpaidVal;
      }
    }

    return (
      <React.Fragment>
        <tr style={{ '& > *': { borderBottom: 'unset' } }}>
          <td style={{ textAlign: 'left', border: '1px solid #DDD', cursor: 'pointer' }} onClick={() => setOpen(!open)}>
            {open ? <KeyboardArrowUp /> : <span>{index + 1}</span>}
          </td>
          <td align="left" style={{ textAlign: 'left', border: '1px solid #DDD' }}>{dayjs(row.itemPurchaseDate).format('DD/MM/YYYY')}</td>
          <td align="left" style={{ textAlign: 'left', border: '1px solid #DDD', fontWeight: 'bold', color: '#30368a' }}>
            IP-{String(row.itemPurchaseNumber).padStart(6, '0')}
          </td>
          <td align="left" style={{ textAlign: 'left', border: '1px solid #DDD' }}>
            {row.manufacturerNumber || '-'}
          </td>
          <td align="left" style={{ textAlign: 'left', border: '1px solid #DDD' }}>{row.status}</td>
          <td align="left" style={{ textAlign: 'left', border: '1px solid #DDD' }}>{formatPurchaseReason(row)}</td>
          <td align="left" style={{ textAlign: 'left', border: '1px solid #DDD' }}>
            <div>${displayTotal.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</div>
            {returnedVal > 0 && (
              <div style={{ fontSize: '10px', color: '#b91c1c', fontWeight: 700 }}>
                Ret: -${returnedVal.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
              </div>
            )}
          </td>
          <td align="left" style={{ textAlign: 'left', border: '1px solid #DDD' }}>            <ViewTooltip title="View">
            <span>
              <IconButton onClick={() => handleOpenView(row._id)}>
                <VisibilityIcon style={{ color: '#202a5a' }} />
              </IconButton>
            </span>
          </ViewTooltip></td>
        </tr>
        <tr>
          <td style={{ textAlign: 'left', border: '1px solid #DDD', paddingBottom: 0, paddingTop: 0 }} colSpan={8}>
            <Collapse in={open} timeout="auto" unmountOnExit>

              <Box sx={{ margin: 1 }}>
                <Typography gutterBottom component="div">
                  ---
                </Typography>
                <table aria-label="collapsible table" >
                  <thead>
                    <tr>
                      <th style={{ border: '1px solid #DDD' }}>#</th>
                      <th style={{ border: '1px solid #DDD' }}>Item</th>
                      <th style={{ border: '1px solid #DDD' }}>Description</th>
                      <th style={{ border: '1px solid #DDD' }}>Qty</th>
                      <th style={{ border: '1px solid #DDD' }}>Price($)</th>
                      <th style={{ border: '1px solid #DDD' }}>Amount Paid(FC)</th>
                      <th style={{ border: '1px solid #DDD' }}>Rate </th>
                      <th style={{ border: '1px solid #DDD' }}>Amount Paid($)</th>
                      <th style={{ border: '1px solid #DDD' }}>Total($)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {
                      row.items.filter(row3 => parseFloat(row3.itemQty) > 0 || Boolean(row3.newDescription && String(row3.newDescription).trim() !== '')).map((row3, i) => {
                        const dName = getItemDisplayName(row3);
                        const iId = getItemId(row3);
                        const catalogItem = (itemInformation || []).find((x) => x._id === iId || (x.itemName && x.itemName === dName));
                        const unitStr = catalogItem?.unit ? String(catalogItem.unit).toUpperCase() : '';
                        return (
                          <tr key={row3.idRow || i}>
                            <td style={{ border: '1px solid #DDD' }}>{i + 1}</td>
                            {
                              Boolean(row3.newDescription && String(row3.newDescription).trim() !== '' && !dName) ?
                                <td colSpan={8} align="center" style={{ border: '1px solid #DDD', fontWeight: 'bold' }}>{row3.newDescription}</td>
                                :
                                <>
                                  <td style={{ border: '1px solid #DDD' }}>{dName || row3.newDescription || '—'}</td>
                                  <td style={{ border: '1px solid #DDD' }}>{row3.itemDescription}</td>
                                  <td style={{ border: '1px solid #DDD' }}>{row3.itemQty} {unitStr}</td>
                                  <td style={{ border: '1px solid #DDD' }}>{parseFloat(row3.itemRate || 0).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</td>
                                  <td style={{ border: '1px solid #DDD' }}>FC{row3.totalAmountFC !== undefined ? parseFloat(row3.totalAmountFC).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',') : 0}</td>
                                  <td style={{ border: '1px solid #DDD' }}>{row3.Taux !== undefined ? parseFloat(row3.Taux).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',') : 0}</td>
                                  <td style={{ border: '1px solid #DDD' }}>${parseFloat(row3.totalAmount || 0).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</td>
                                  <td style={{ border: '1px solid #DDD' }}>{row3.fcConvertToUsdTotal !== undefined ? parseFloat(row3.fcConvertToUsdTotal).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',') : 0}</td>
                                </>
                            }
                          </tr>
                        )
                      })
                    }
                  </tbody>
                </table>
              </Box>
            </Collapse>
          </td>
        </tr>
      </React.Fragment>
    );
  }

  const [filterPaid, setFilterPaid] = useState('all');

  const handleFilterChange = (status) => {
    setFilterPaid(status);
  };

  const filteredArray1 = newArray1.filter((row) => {
    if (filterPaid === 'all') return true;
    if (filterPaid === 'paid') return row.status === undefined || row.status?.toLowerCase() === 'paid' || row.status?.toLowerCase() === 'partially-paid';
    if (filterPaid === 'unpaid') return row.status?.toLowerCase() === 'unpaid' || row.status?.toLowerCase() === 'partially-paid';
    return true;
  });

  const payFc = filteredArray1.filter((row1) => {
    const st = String(row1.status || '').trim().toLowerCase();
    if (['void', 'voided', 'cancelled', 'canceled', 'draft'].includes(st)) return false;
    return isMatchingSupplier(row1);
  }).reduce((acc, row) => {
    const totalVal = parseFloat(row.totalUSD !== undefined && row.totalUSD !== null ? row.totalUSD : (row.total || 0)) || 0;
    if (row.status?.toLowerCase() === 'partially-paid') {
      const paidVal = (row.payments || []).reduce((sum, p) => {
        const safeR = parseFloat(p.rate) > 0 ? parseFloat(p.rate) : 2800;
        return sum + (parseFloat(p.totalUSD) || (parseFloat(p.amount || 0) + (parseFloat(p.amountFC || 0) / safeR)));
      }, 0);
      if (filterPaid === 'paid') {
        return acc + paidVal;
      } else if (filterPaid === 'unpaid') {
        return acc + Math.max(0, totalVal - paidVal);
      }
    }
    return acc + totalVal;
  }, 0)

  // --- Supplier Statement States & Calculations ---
  const [selectOptions, setSelectOptions] = useState('Year');
  const [startDate, setStartDate] = useState(() => {
    const stored = localStorage.getItem('StartDateSupplierStatement');
    return stored ? new Date(JSON.parse(stored)) : new Date();
  });
  const [fromDate, setFromDate] = useState(() => {
    const stored = localStorage.getItem('FromDateSupplierStatement');
    return stored ? new Date(JSON.parse(stored)) : new Date(new Date().getFullYear(), 0, 1);
  });
  const [endDate, setEndDate] = useState(() => {
    const stored = localStorage.getItem('EndDateSupplierStatement');
    return stored ? new Date(JSON.parse(stored)) : new Date();
  });

  const handleChangeDate = (date) => {
    setStartDate(date);
    localStorage.setItem('StartDateSupplierStatement', JSON.stringify(date));
  };
  const handleChangeDateFrom = (date) => {
    setFromDate(date);
    localStorage.setItem('FromDateSupplierStatement', JSON.stringify(date));
  };
  const handleChangeDateEnd = (date) => {
    setEndDate(date);
    localStorage.setItem('EndDateSupplierStatement', JSON.stringify(date));
  };

  const statementPrintRef = useRef(null);
  const handlePrintStatement = useReactToPrint({
    content: () => statementPrintRef.current,
    documentTitle: `Statement - ${StoreName || 'Supplier'}`,
    pageStyle: `@page { size: A4 portrait; margin: 8mm 10mm 10mm 10mm; } @media print { body { -webkit-print-color-adjust: exact; print-color-adjust: exact; } }`,
  });

  // Rule 196: Dedicated unclipped multi-page A4 print handler (all groups auto-expanded) & Excel export for ITEM-SUMMARY
  const itemSummaryPrintRef = useRef(null);
  const handlePrintItemSummary = useReactToPrint({
    content: () => itemSummaryPrintRef.current,
    documentTitle: `Item Summary - ${StoreName || 'Supplier'}`,
    pageStyle: `
      @page { size: A4 portrait; margin: 8mm 10mm 10mm 10mm; }
      @media print {
        html, body { height: auto !important; overflow: visible !important; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
        .item-summary-print-root, .item-summary-print-root * { max-height: none !important; overflow: visible !important; }
        .item-summary-print-root thead { display: table-header-group; }
        .item-summary-print-root tr { page-break-inside: avoid; break-inside: avoid; }
        .item-summary-print-group-header { page-break-after: avoid; break-after: avoid; }
        .no-print { display: none !important; }
      }
    `,
  });

  const handleExportItemSummaryExcel = async () => {
    try {
      const workbook = new ExcelJS.Workbook();
      const round2 = (v) => Math.round(((Number(v) || 0) + Number.EPSILON) * 100) / 100;
      const safeSupName = String(StoreName || 'Supplier').replace(/[\\/:*?"<>|]/g, '_').trim() || 'Supplier';

      // Sheet 1: Grouped Summary
      const ws1 = workbook.addWorksheet('Grouped Summary');
      ws1.columns = [
        { header: '#', key: 'idx', width: 6 },
        { header: 'ITEM / MODEL', key: 'item', width: 32 },
        { header: 'DESCRIPTION', key: 'desc', width: 28 },
        { header: 'ENTRIES COUNT', key: 'entries', width: 15 },
        { header: 'TOTAL QTY', key: 'qty', width: 13 },
        { header: 'UNIT', key: 'unit', width: 10 },
        { header: 'LAST PRICE ($)', key: 'lastPrice', width: 15 },
        { header: 'AVG PRICE ($)', key: 'avgPrice', width: 15 },
        { header: 'TOTAL PAID (FC)', key: 'paidFC', width: 18 },
        { header: 'TOTAL PAID ($)', key: 'paidUSD', width: 16 },
        { header: 'TOTAL ($)', key: 'totalUSD', width: 16 },
      ];
      ws1.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
      ws1.getRow(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF093170' } };

      let grandEntries = 0;
      let grandQty = 0;
      let grandPaidFC = 0;
      let grandPaidUSD = 0;
      let grandTotalUSD = 0;

      groupedItemSummary.forEach((grp, idx) => {
        grandEntries += grp.entryCount;
        grandQty = round2(grandQty + grp.totalQty);
        grandPaidFC = round2(grandPaidFC + grp.totalAmountFC);
        grandPaidUSD = round2(grandPaidUSD + grp.totalAmountUSD);
        grandTotalUSD = round2(grandTotalUSD + grp.totalConvertedUSD);
        ws1.addRow({
          idx: idx + 1,
          item: grp.displayName,
          desc: grp.itemDescription || '',
          entries: grp.entryCount,
          qty: grp.totalQty,
          unit: grp.unitStr || '',
          lastPrice: round2(grp.latestPrice),
          avgPrice: round2(grp.avgPrice),
          paidFC: round2(grp.totalAmountFC),
          paidUSD: round2(grp.totalAmountUSD),
          totalUSD: round2(grp.totalConvertedUSD),
        });
      });

      const totalRow1 = ws1.addRow({
        idx: '',
        item: 'GRAND TOTAL',
        desc: '',
        entries: grandEntries,
        qty: grandQty,
        unit: '',
        lastPrice: '',
        avgPrice: '',
        paidFC: grandPaidFC,
        paidUSD: grandPaidUSD,
        totalUSD: grandTotalUSD,
      });
      totalRow1.font = { bold: true };
      totalRow1.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFE8F1FF' } };

      // Sheet 2: Full Purchase History
      const ws2 = workbook.addWorksheet('Full Purchase History');
      ws2.columns = [
        { header: 'ITEM / MODEL', key: 'item', width: 32 },
        { header: 'DESCRIPTION', key: 'desc', width: 26 },
        { header: 'REF / IP #', key: 'ipRef', width: 16 },
        { header: 'DATE', key: 'date', width: 14 },
        { header: 'QTY', key: 'qty', width: 11 },
        { header: 'UNIT', key: 'unit', width: 10 },
        { header: 'PRICE ($)', key: 'price', width: 14 },
        { header: 'AMOUNT PAID (FC)', key: 'paidFC', width: 18 },
        { header: 'RATE', key: 'rate', width: 12 },
        { header: 'AMOUNT PAID ($)', key: 'paidUSD', width: 16 },
        { header: 'TOTAL ($)', key: 'totalUSD', width: 16 },
      ];
      ws2.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
      ws2.getRow(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF093170' } };

      groupedItemSummary.forEach((grp) => {
        grp.entries.forEach((entry) => {
          ws2.addRow({
            item: grp.displayName,
            desc: entry.itemDescription || grp.itemDescription || '',
            ipRef: entry.ipRef || '',
            date: entry.date ? dayjs(entry.date).format('DD/MM/YYYY') : '',
            qty: Number(entry.itemQty || 0),
            unit: grp.unitStr || '',
            price: round2(entry.itemRate || 0),
            paidFC: round2(entry.totalAmountFC || 0),
            rate: Number(entry.Taux || 0),
            paidUSD: round2(entry.totalAmount || 0),
            totalUSD: round2(entry.fcConvertToUsdTotal !== undefined ? entry.fcConvertToUsdTotal : (entry.totalAmount || 0)),
          });
        });
      });

      const totalRow2 = ws2.addRow({
        item: 'GRAND TOTAL',
        desc: '',
        ipRef: '',
        date: '',
        qty: grandQty,
        unit: '',
        price: '',
        paidFC: grandPaidFC,
        rate: '',
        paidUSD: grandPaidUSD,
        totalUSD: grandTotalUSD,
      });
      totalRow2.font = { bold: true };
      totalRow2.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFE8F1FF' } };

      const buffer = await workbook.xlsx.writeBuffer();
      const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
      saveAs(blob, `${safeSupName}_Item_Summary_${dayjs().format('YYYY-MM-DD')}.xlsx`);
    } catch (err) {
      console.error('Error exporting Supplier Item Summary Excel:', err);
    }
  };

  const transactionYears = new Date(startDate).getFullYear();
  const sortedPurchases = [...itemPurchase]
    .filter((p) => {
      const st = String(p.status || '').trim().toLowerCase();
      if (['void', 'voided', 'cancelled', 'canceled', 'draft'].includes(st)) return false;
      return isMatchingSupplier(p);
    })
    .sort((a, b) => new Date(a.itemPurchaseDate) - new Date(b.itemPurchaseDate));

  const sortedSupplierReturns = [...(supplierReturns || [])]
    .filter((r) => String(r?.reason || '').trim().toLowerCase() === 'supplier return')
    .sort((a, b) => new Date(a.itemOutDate) - new Date(b.itemOutDate));

  let openingBalanceTotal = 0;
  let periodPurchases = [];
  let periodReturns = [];

  if (selectOptions === 'Year') {
    const prePurchaseBal = sortedPurchases
      .filter((p) => new Date(p.itemPurchaseDate).getFullYear() < transactionYears)
      .reduce((acc, p) => {
        const pTotal = parseFloat(p.totalUSD !== undefined ? p.totalUSD : p.total || 0);
        const pPaid = (Array.isArray(p.payments) && p.payments.length > 0) ? p.payments.reduce((sum, pay) => sum + (parseFloat(pay.totalUSD) || (parseFloat(pay.amount || 0) + (parseFloat(pay.amountFC || 0) / (parseFloat(pay.rate) > 0 ? parseFloat(pay.rate) : 2800)))), 0) : ((p.status || '').toLowerCase() === 'paid' ? pTotal : 0);
        return acc + Math.max(0, pTotal - pPaid);
      }, 0);
    const preReturnCredit = sortedSupplierReturns
      .filter((r) => new Date(r.itemOutDate).getFullYear() < transactionYears)
      .reduce((acc, r) => acc + (parseFloat(r.returnTotalUSD) || 0), 0);
    openingBalanceTotal = Math.max(0, prePurchaseBal - preReturnCredit);

    periodPurchases = sortedPurchases.filter((p) => new Date(p.itemPurchaseDate).getFullYear() === transactionYears);
    periodReturns = sortedSupplierReturns.filter((r) => new Date(r.itemOutDate).getFullYear() === transactionYears);
  } else if (selectOptions === 'Custom') {
    const startCustom = dayjs(fromDate).startOf('day');
    const endCustom = dayjs(endDate).endOf('day');

    const prePurchaseBal = sortedPurchases
      .filter((p) => dayjs(p.itemPurchaseDate).isBefore(startCustom))
      .reduce((acc, p) => {
        const pTotal = parseFloat(p.totalUSD !== undefined ? p.totalUSD : p.total || 0);
        const pPaid = (p.payments || []).reduce((sum, pay) => sum + (pay.totalUSD || (parseFloat(pay.amount || 0) + (parseFloat(pay.amountFC || 0) / (parseFloat(pay.rate) > 0 ? parseFloat(pay.rate) : 2800)))), 0) || ((p.status || '').toLowerCase() === 'paid' ? pTotal : 0);
        return acc + Math.max(0, pTotal - pPaid);
      }, 0);
    const preReturnCredit = sortedSupplierReturns
      .filter((r) => dayjs(r.itemOutDate).isBefore(startCustom))
      .reduce((acc, r) => acc + (parseFloat(r.returnTotalUSD) || 0), 0);
    openingBalanceTotal = Math.max(0, prePurchaseBal - preReturnCredit);

    periodPurchases = sortedPurchases.filter((p) => {
      const d = dayjs(p.itemPurchaseDate);
      return (d.isAfter(startCustom) || d.isSame(startCustom, 'day')) && (d.isBefore(endCustom) || d.isSame(endCustom, 'day'));
    });
    periodReturns = sortedSupplierReturns.filter((r) => {
      const d = dayjs(r.itemOutDate);
      return (d.isAfter(startCustom) || d.isSame(startCustom, 'day')) && (d.isBefore(endCustom) || d.isSame(endCustom, 'day'));
    });
  } else if (selectOptions === 'All Outstanding') {
    openingBalanceTotal = 0;
    periodPurchases = sortedPurchases.filter((p) => {
      const pTotal = parseFloat(p.totalUSD !== undefined ? p.totalUSD : p.total || 0);
      const pRet = parseFloat(p.returnedAmountUSD || 0);
      const pNet = Math.max(0, pTotal - pRet);
      const pPaid = (p.payments || []).reduce((sum, pay) => sum + (pay.totalUSD || (parseFloat(pay.amount || 0) + (parseFloat(pay.amountFC || 0) / (parseFloat(pay.rate) > 0 ? parseFloat(pay.rate) : 2800)))), 0) || ((p.status || '').toLowerCase() === 'paid' ? pNet : 0);
      return (pNet - pPaid) > 0.01;
    });
    const outIpIds = new Set(periodPurchases.map((p) => String(p._id)));
    periodReturns = sortedSupplierReturns.filter((r) => outIpIds.has(String(r.linkedPurchaseId || r.reference?._id || '')));
  } else {
    // All
    openingBalanceTotal = 0;
    periodPurchases = sortedPurchases;
    periodReturns = sortedSupplierReturns;
  }

  const grossPurchasedTotal = periodPurchases.reduce((sum, p) => sum + parseFloat(p.totalUSD !== undefined ? p.totalUSD : p.total || 0), 0);
  const periodReturnsTotal = periodReturns.reduce((sum, r) => sum + (parseFloat(r.returnTotalUSD) || 0), 0);
  const invoicePurchasedTotal = Math.max(0, grossPurchasedTotal - periodReturnsTotal);
  const paymentPaidTotal = periodPurchases.reduce((sum, p) => {
    const pTotal = parseFloat(p.totalUSD !== undefined ? p.totalUSD : p.total || 0);
    const pRet = parseFloat(p.returnedAmountUSD || 0);
    const pNet = Math.max(0, pTotal - pRet);
    const pPaid = (p.payments || []).reduce((s, pay) => s + (pay.totalUSD || (parseFloat(pay.amount || 0) + (parseFloat(pay.amountFC || 0) / (parseFloat(pay.rate) > 0 ? parseFloat(pay.rate) : 2800)))), 0) || ((p.status || '').toLowerCase() === 'paid' ? pNet : 0);
    return sum + pPaid;
  }, 0);
  const totalBalanceDue = (openingBalanceTotal + invoicePurchasedTotal) - paymentPaidTotal;

  let currentRunningBalance = openingBalanceTotal;
  const statementRows = [];

  if (openingBalanceTotal > 0 && (selectOptions === 'Year' || selectOptions === 'Custom')) {
    statementRows.push({
      isOpening: true,
      date: selectOptions === 'Year' ? new Date(transactionYears, 0, 1) : fromDate,
      transaction: '*** Opening Balance ***',
      details: 'Balance brought forward',
      purchaseAmount: openingBalanceTotal,
      paidAmount: 0,
      balance: openingBalanceTotal,
    });
  }

  // Rule 204: Interleave Purchases & Supplier Returns chronologically
  const mergedEvents = [
    ...periodPurchases.map((p) => ({ kind: 'purchase', date: new Date(p.itemPurchaseDate || 0).getTime(), doc: p })),
    ...periodReturns.map((r) => ({ kind: 'return', date: new Date(r.itemOutDate || 0).getTime(), doc: r })),
  ].sort((a, b) => a.date - b.date);

  mergedEvents.forEach((ev) => {
    if (ev.kind === 'purchase') {
      const p = ev.doc;
      const pTotal = parseFloat(p.totalUSD !== undefined ? p.totalUSD : p.total || 0);
      const pRet = parseFloat(p.returnedAmountUSD || 0);
      const pNet = Math.max(0, pTotal - pRet);
      const pPaid = (p.payments || []).reduce((s, pay) => s + (pay.totalUSD || (parseFloat(pay.amount || 0) + (parseFloat(pay.amountFC || 0) / (parseFloat(pay.rate) > 0 ? parseFloat(pay.rate) : 2800)))), 0) || ((p.status || '').toLowerCase() === 'paid' ? pNet : 0);
      currentRunningBalance = currentRunningBalance + pTotal - pPaid;

      statementRows.push({
        _id: p._id,
        isOpening: false,
        isSupplierReturn: false,
        date: p.itemPurchaseDate,
        itemPurchaseNumber: p.itemPurchaseNumber,
        transaction: `IP-${String(p.itemPurchaseNumber).padStart(6, '0')}`,
        details: formatStatementDetails(p),
        purchaseAmount: pTotal,
        paidAmount: pPaid,
        balance: currentRunningBalance,
        status: p.status,
        payments: p.payments,
      });
    } else {
      const r = ev.doc;
      const retAmt = parseFloat(r.returnTotalUSD) || 0;
      currentRunningBalance = currentRunningBalance - retAmt;
      const rNum = `R-${String(r.outNumber || '').padStart(4, '0')}`;
      const ipRef = r.linkedPurchaseRef || (r.linkedPurchaseNumber ? `IP-${String(r.linkedPurchaseNumber).padStart(6, '0')}` : '');
      statementRows.push({
        _id: r._id,
        isOpening: false,
        isSupplierReturn: true,
        date: r.itemOutDate,
        transaction: rNum,
        details: `Supplier Return${ipRef ? ` -> ${ipRef}` : ''}${r.description ? ` (${r.description})` : ''}`,
        purchaseAmount: -retAmt,
        paidAmount: 0,
        balance: currentRunningBalance,
      });
    }
  });
  if (isMobile) {
    const activeSupplier = (supplier || []).find((row) => row._id === id) || null;
    const fmtUsd = (n) => Number(n || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    return (
      <Box sx={{ width: '100%', px: 1.25, py: 1.5, pb: 6, boxSizing: 'border-box', overflowX: 'hidden' }}>
        {loadingData ? (
          <Box sx={{ py: 6, textAlign: 'center' }}><Loader /></Box>
        ) : !activeSupplier ? (
          <Paper sx={{ p: 3, textAlign: 'center', borderRadius: 2 }}>
            <Typography variant="body2" color="text.secondary">Supplier not found.</Typography>
          </Paper>
        ) : (
          <>
            <Paper sx={{ p: 2, mb: 1.5, borderRadius: 2.5, borderLeft: '4px solid #30368a' }}>
              <Typography variant="subtitle1" sx={{ fontWeight: 800, color: '#0f172a' }}>
                {activeSupplier.storeName || activeSupplier.supplierName}
              </Typography>
              {activeSupplier.supplierName && activeSupplier.storeName && (
                <Typography variant="caption" color="text.secondary" display="block">
                  Contact: {activeSupplier.supplierName}
                </Typography>
              )}
              <Typography variant="caption" color="text.secondary" display="block">
                {[activeSupplier.customerPhone1, activeSupplier.address].filter(Boolean).join(' • ') || 'No contact details'}
              </Typography>
              <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mt: 1 }}>
                <Chip label={`Purchases: ${(itemPurchase || []).length}`} size="small" sx={{ bgcolor: '#eef2ff', color: '#30368a', fontWeight: 700 }} />
                <Chip label={`Items: ${groupedItemSummary.length}`} size="small" sx={{ bgcolor: '#dcfce7', color: '#166534', fontWeight: 700 }} />
              </Box>
            </Paper>

            <Paper sx={{ mb: 1.5, borderRadius: 2 }}>
              <TabContext value={value3}>
                <TabList
                  onChange={handleChange3}
                  variant="scrollable"
                  scrollButtons="auto"
                  sx={{ borderBottom: '1px solid #e2e8f0' }}
                >
                  <Tab label="OVERVIEW" value="1" sx={{ fontSize: '0.75rem', fontWeight: 700, minWidth: 85 }} />
                  <Tab label="IN-SUMMARY" value="2" sx={{ fontSize: '0.75rem', fontWeight: 700, minWidth: 95 }} />
                  <Tab label="ITEM-SUMMARY" value="3" sx={{ fontSize: '0.75rem', fontWeight: 700, minWidth: 105 }} />
                  <Tab label="STATEMENT" value="4" sx={{ fontSize: '0.75rem', fontWeight: 700, minWidth: 90 }} />
                </TabList>

                <TabPanel value="1" sx={{ p: 1.5 }}>
                  <Typography variant="body2" sx={{ mb: 0.75 }}><strong>Store Name:</strong> {activeSupplier.storeName || '—'}</Typography>
                  <Typography variant="body2" sx={{ mb: 0.75 }}><strong>Supplier:</strong> {activeSupplier.supplierName || '—'}</Typography>
                  <Typography variant="body2" sx={{ mb: 0.75 }}><strong>Phone 1:</strong> {activeSupplier.customerPhone1 || '—'}</Typography>
                  <Typography variant="body2" sx={{ mb: 0.75 }}><strong>Phone 2:</strong> {activeSupplier.customerPhone2 || '—'}</Typography>
                  <Typography variant="body2" sx={{ mb: 0.75 }}><strong>Address:</strong> {activeSupplier.address || '—'}</Typography>
                  <Typography variant="body2"><strong>Description:</strong> {activeSupplier.description || '—'}</Typography>
                </TabPanel>

                <TabPanel value="2" sx={{ p: 1.5 }}>
                  {(itemPurchase || []).length === 0 ? (
                    <Typography variant="body2" color="text.secondary" align="center" sx={{ py: 3 }}>No purchases recorded.</Typography>
                  ) : (
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                      {(itemPurchase || []).map((p) => (
                        <Paper key={p._id} variant="outlined" sx={{ p: 1.25, borderRadius: 2 }}>
                          <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.35 }}>
                            <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#30368a' }}>
                              IP-{String(p.itemPurchaseNumber || '').padStart(6, '0')}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              {p.itemPurchaseDate ? dayjs(p.itemPurchaseDate).format('DD/MM/YYYY') : '-'}
                            </Typography>
                          </Box>
                          <Typography variant="caption" display="block" color="text.secondary">
                            Status: <strong>{p.status || '—'}</strong> • Total: <strong>${fmtUsd(p.totalUSD !== undefined ? p.totalUSD : p.total)}</strong>
                          </Typography>
                        </Paper>
                      ))}
                    </Box>
                  )}
                </TabPanel>

                <TabPanel value="3" sx={{ p: 1.5 }}>
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, mb: 1.5 }}>
                    <TextField
                      size="small"
                      fullWidth
                      placeholder="Search item, model, IP-#..."
                      value={search4}
                      onChange={(e) => setSearch4(e.target.value)}
                    />
                    <Box sx={{ display: 'flex', gap: 1 }}>
                      <Button
                        size="small"
                        variant="outlined"
                        fullWidth
                        startIcon={<LocalPrintshop />}
                        onClick={handlePrintItemSummary}
                        sx={{ textTransform: 'none', fontWeight: 600 }}
                      >
                        Print All
                      </Button>
                      <Button
                        size="small"
                        variant="outlined"
                        fullWidth
                        startIcon={<Explicit />}
                        onClick={handleExportItemSummaryExcel}
                        sx={{ textTransform: 'none', color: '#15803d', borderColor: '#15803d', fontWeight: 600 }}
                      >
                        Export Excel
                      </Button>
                    </Box>
                  </Box>

                  {groupedItemSummary.length === 0 ? (
                    <Typography variant="body2" color="text.secondary" align="center" sx={{ py: 3 }}>No matching items.</Typography>
                  ) : (
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                      {groupedItemSummary.map((group) => {
                        const isExpanded = Boolean(expandedSummaryGroups[group.groupKey]);
                        return (
                          <Paper key={group.groupKey} variant="outlined" sx={{ borderRadius: 2, overflow: 'hidden' }}>
                            <Box
                              onClick={() => toggleSummaryGroup(group.groupKey)}
                              sx={{ p: 1.25, cursor: 'pointer', bgcolor: isExpanded ? '#eef2ff' : '#ffffff' }}
                            >
                              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 1 }}>
                                <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#0f172a', flex: 1 }}>
                                  {group.itemName}
                                </Typography>
                                <Chip label={`${group.entryCount}x`} size="small" sx={{ height: 20, fontSize: '0.7rem', fontWeight: 700, bgcolor: '#dbeafe', color: '#1d4ed8' }} />
                              </Box>
                              {group.itemDescription && (
                                <Typography variant="caption" color="text.secondary" display="block" sx={{ mb: 0.5 }}>
                                  {group.itemDescription}
                                </Typography>
                              )}
                              <Box sx={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', fontWeight: 700, color: '#30368a' }}>
                                <span>Qty: {group.totalQty} {group.unit || ''}</span>
                                <span>Total: ${fmtUsd(group.totalConvertedUSD)}</span>
                              </Box>
                            </Box>
                            <Collapse in={isExpanded} timeout="auto" unmountOnExit>
                              <Box sx={{ p: 1, bgcolor: '#f8fafc', borderTop: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', gap: 0.75 }}>
                                {(group.entries || []).map((entry, idx) => (
                                  <Box key={idx} sx={{ p: 0.75, bgcolor: '#ffffff', borderRadius: 1, border: '1px solid #e2e8f0', fontSize: '0.74rem' }}>
                                    <Box sx={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700 }}>
                                      <span>{entry.refNumber || 'IP-'}</span>
                                      <span>{entry.date ? dayjs(entry.date).format('DD/MM/YYYY') : '-'}</span>
                                    </Box>
                                    <Box sx={{ display: 'flex', justifyContent: 'space-between', color: '#475569', mt: 0.25 }}>
                                      <span>Qty: {entry.itemQty} @ ${fmtUsd(entry.unitPrice)}</span>
                                      <span><strong>${fmtUsd(entry.totalUSD)}</strong></span>
                                    </Box>
                                  </Box>
                                ))}
                              </Box>
                            </Collapse>
                          </Paper>
                        );
                      })}
                    </Box>
                  )}
                </TabPanel>

                <TabPanel value="4" sx={{ p: 1.5 }}>
                  {(statementRows || []).length === 0 ? (
                    <Typography variant="body2" color="text.secondary" align="center" sx={{ py: 3 }}>No statement transactions.</Typography>
                  ) : (
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                      {(statementRows || []).map((st, idx) => (
                        <Paper key={st._id || idx} variant="outlined" sx={{ p: 1.25, borderRadius: 2 }}>
                          <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.25 }}>
                            <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#30368a' }}>{st.transaction}</Typography>
                            <Typography variant="caption" color="text.secondary">
                              {st.date ? dayjs(st.date).format('DD/MM/YYYY') : '-'}
                            </Typography>
                          </Box>
                          <Box sx={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.76rem' }}>
                            <span>Pur: ${fmtUsd(st.purchaseAmount)}</span>
                            <span>Paid: ${fmtUsd(st.paidAmount)}</span>
                            <span><strong>Bal: ${fmtUsd(st.balance)}</strong></span>
                          </Box>
                        </Paper>
                      ))}
                    </Box>
                  )}
                </TabPanel>
              </TabContext>
            </Paper>

            <Box sx={{ display: 'none', '@media print': { display: 'block' } }}>
              <div ref={itemSummaryPrintRef} className="item-summary-print-root" style={{ padding: '8px', backgroundColor: '#ffffff' }}>
                <PrintHeader />
                <h3 style={{ color: '#093170', marginBottom: 8 }}>{activeSupplier.storeName || activeSupplier.supplierName} — ITEM SUMMARY</h3>
                {groupedItemSummary.map((group) => (
                  <div key={`mprint-${group.groupKey}`} style={{ marginBottom: 10, borderBottom: '1px solid #cbd5e1', paddingBottom: 6 }}>
                    <div style={{ fontWeight: 700, fontSize: 12 }}>{group.itemName} (Qty: {group.totalQty} | Total: ${fmtUsd(group.totalConvertedUSD)})</div>
                    {(group.entries || []).map((entry, idx) => (
                      <div key={idx} style={{ fontSize: 11, color: '#334155', paddingLeft: 10 }}>
                        {entry.refNumber} • {entry.date ? dayjs(entry.date).format('DD/MM/YYYY') : '-'} • Qty: {entry.itemQty} • ${fmtUsd(entry.totalUSD)}
                      </div>
                    ))}
                  </div>
                ))}
                <PrintFooter />
              </div>
            </Box>
          </>
        )}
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
              Supplier Information
            </Typography>
            <IconButton onClick={() => navigate('/SupplierAdminView')}>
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
            <SideMaintenance />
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
          <Container maxWidth="none" sx={{ mt: 2 }} >
            {
              loadingData ? <div >
                <div style={{ position: 'relative', top: '120px' }}>
                  <Loader />
                </div>
              </div> : (
                <div>
                  <div>
                    <Grid container spacing={2}>
                      {show === 1 ?
                        <Grid item xs={3}>
                          <SupplierName onId={id} />
                        </Grid> :
                        ""}
                      <Grid item xs={9}>
                        <div className='itemInfoContainer2'>
                          <div style={{ width: '100%', background: 'white' }}>

                            {item?.filter(row => row._id === id)?.map((row) => (
                              <div key={row._id}>
                                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                  <div style={{ width: '100%', padding: '10px' }}>
                                    <Typography style={{ fontWeight: 'bold', fontSize: '20px' }}>{row.storeName.toUpperCase()}</Typography>
                                  </div>
                                  <div style={{ position: 'relative', float: 'right' }}>
                                  <Button
                                    id="demo-customized-button"
                                    aria-controls={open ? 'demo-customized-menu' : undefined}
                                    aria-haspopup="true"
                                    aria-expanded={open ? 'true' : undefined}
                                    variant="contained"
                                    disableElevation
                                    onClick={handleClick}
                                    endIcon={<KeyboardArrowDown />}
                                    sx={{
                                      bgcolor: 'gray',
                                      color: 'white',
                                      '&:hover': {
                                        bgcolor: 'white',
                                        color: 'gray',
                                        border: '1px solid gray',
                                      }
                                    }}
                                  >
                                    Options
                                  </Button>
                                  <Menu
                                    id="demo-customized-menu"
                                    MenuListProps={{
                                      'aria-labelledby': 'demo-customized-button',
                                    }}
                                    anchorEl={anchorEl}
                                    open={open}
                                    onClose={handleCloseMenu}
                                    TransitionComponent={Fade}
                                  >
                                    <MenuItem >
                                      <NavLink to={`/SupplierFormUpdate/${row._id}`} className='LinkName' style={{ display: 'flex', gap: '20px', alignItems: 'center', color: 'gray' }}>
                                        <EditIcon />
                                        <Typography>Edit</Typography>
                                      </NavLink>
                                    </MenuItem>
                                    <Divider />
                                    <MenuItem onClick={() => {
                                      if (value3 === '3') {
                                        handlePrintItemSummary();
                                      } else if (value3 === '4') {
                                        handlePrintStatement();
                                      } else {
                                        handlePrint();
                                      }
                                      handleCloseMenu();
                                    }}>
                                      <div style={{ display: 'flex', gap: '20px', alignItems: 'center', color: 'gray' }}>
                                        <LocalPrintshop />
                                        <Typography>Print</Typography>
                                      </div>
                                    </MenuItem>
                                    <MenuItem onClick={() => { handleExportItemSummaryExcel(); handleCloseMenu(); }}>
                                      <div style={{ display: 'flex', gap: '20px', alignItems: 'center', color: '#15803d' }}>
                                        <Explicit />
                                        <Typography>Export Excel (Item Summary)</Typography>
                                      </div>
                                    </MenuItem>
                                    <Divider />
                                    <MenuItem onClick={() => handleShow(2)}> <span style={{ color: 'gray' }}>Comments</span> </MenuItem>
                                    <MenuItem onClick={() => handleShow(3)}> <span style={{ color: 'gray' }}>History</span></MenuItem>
                                  </Menu>
                                  </div>
                                </div>
                                <Box sx={{ width: '100%' }} ref={componentRef}>
                                  <TabContext
                                    value={value3}
                                  >
                                    <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
                                      <TabList
                                        onChange={handleChange3}
                                        aria-label="lab API tabs example"
                                        sx={{
                                          '& .MuiTabs-indicator': {
                                            backgroundColor: 'white',
                                            height: '0px'
                                          }
                                        }}
                                      >
                                        <Tab
                                          label="Overview"
                                          value="1"
                                          sx={{
                                            '&.Mui-selected': {
                                              color: 'white',
                                              backgroundColor: 'gray',
                                              borderRadius: '10px'
                                            }, '&:hover': {
                                              color: 'gray',
                                              bgcolor: 'white',
                                              border: '1px solid gray',
                                              borderRadius: '10px'
                                            }
                                          }}
                                        />
                                        <Tab
                                          label="In-Summary"
                                          value="2"
                                          sx={{
                                            '&.Mui-selected': {
                                              color: 'white',
                                              backgroundColor: 'gray',
                                              borderRadius: '10px'
                                            }, '&:hover': {
                                              color: 'gray',
                                              bgcolor: 'white',
                                              border: '1px solid gray',
                                              borderRadius: '10px'
                                            }
                                          }}
                                        />
                                        <Tab
                                          label="Item-Summary"
                                          value="3"
                                          sx={{
                                            '&.Mui-selected': {
                                              color: 'white',
                                              backgroundColor: 'gray',
                                              borderRadius: '10px'
                                            }, '&:hover': {
                                              color: 'gray',
                                              bgcolor: 'white',
                                              border: '1px solid gray',
                                              borderRadius: '10px'
                                            }
                                          }}
                                        />
                                        <Tab
                                          label="Statement"
                                          value="4"
                                          sx={{
                                            '&.Mui-selected': {
                                              color: 'white',
                                              backgroundColor: 'gray',
                                              borderRadius: '10px'
                                            }, '&:hover': {
                                              color: 'gray',
                                              bgcolor: 'white',
                                              border: '1px solid gray',
                                              borderRadius: '10px'
                                            }
                                          }}
                                        />
                                      </TabList>
                                    </Box>
                                    <TabPanel value="1" sx={{ height: 'calc(100vh - 230px)', overflow: 'hidden', overflowY: 'auto' }}>
                                      <div>

                                        <Card sx={{ marginBottom: '20px' }}>
                                          <CardContent sx={{ width: "100%" }}>
                                            <div style={{ display: 'flex', gap: '15px', padding: '20px', fontSize: '20px', marginBottom: '5px' }}>
                                              <table style={{ marginBottom: '5px' }}>
                                                <tbody>
                                                  <tr>
                                                    <th align='left' style={{ height: '30px' }}><span >Name</span></th>
                                                    <td><span style={{ color: 'gray' }}>{(typeof row.supplierName === 'string' ? row.supplierName : (row.supplierName?.supplierName || row.supplierName?.name || '')).toUpperCase()}</span></td>
                                                  </tr>
                                                  <tr>
                                                    <th align='left' style={{ height: '30px' }}><span >Store</span></th>
                                                    <td><span style={{ color: 'gray' }}>{row.storeName.toUpperCase()}</span></td>
                                                  </tr>
                                                  <tr>
                                                    <th align='left' style={{ height: '30px' }}><span >Phone 1</span></th>
                                                    <td><span style={{ color: 'gray' }}>{row.customerPhone1.toUpperCase()}</span></td>
                                                  </tr>
                                                  <tr>
                                                    <th align='left' style={{ height: '30px' }}><span >Phone 2</span></th>
                                                    <td style={{ color: 'gray' }}><span>{row.customerPhone2.toUpperCase()}</span></td>
                                                  </tr>
                                                  <tr>
                                                    <th align='left' style={{ height: '30px' }}><span >Address</span></th>
                                                    <td style={{ color: 'gray' }}><span>{row.address.toUpperCase()}</span></td>
                                                  </tr>
                                                  <tr>
                                                    <th align='left' style={{ height: '30px' }}><span >Description</span></th>
                                                    <td style={{ color: 'gray' }}><span>{row.description.toUpperCase()}</span></td>
                                                  </tr>
                                                  <tr>

                                                  </tr>

                                                </tbody>
                                              </table>
                                            </div>
                                          </CardContent>
                                        </Card>

                                      </div>
                                    </TabPanel>
                                    <TabPanel value="2" sx={{ height: 'calc(100vh - 230px)', overflow: 'hidden', overflowY: 'auto' }}>
                                      <Card>
                                        <CardContent>
                                          <section style={{ position: 'relative', float: 'left', padding: '10px', display: 'flex', gap: '10px' }}>
                                            <span colSpan={2}>Total</span>
                                            <span colSpan={2} sx={{ textAlign: 'right' }}>
                                              ${payFc?.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                                            </span>
                                          </section>
                                          <section style={{ position: 'relative', float: 'right', padding: '10px' }}>
                                            <TextField
                                              label='search'
                                              id='search'
                                              value={search}
                                              variant="standard"
                                              onChange={handleSearch}
                                            />
                                            <Button onClick={() => handleFilterChange('all')}>All</Button>
                                            <Button onClick={() => handleFilterChange('paid')}>Paid</Button>
                                            <Button onClick={() => handleFilterChange('unpaid')}>Unpaid</Button>
                                            <Button
                                              onClick={() => { setValue3('4'); localStorage.setItem('TabSupplierView', '4'); }}
                                              sx={{ ml: 1, backgroundColor: '#30368a', color: 'white', '&:hover': { backgroundColor: '#202a5a' } }}
                                            >
                                              Supplier Statement
                                            </Button>
                                          </section>
                                          <table className="secondTable" style={{ width: '100%', fontSize: '80%', marginBottom: '5px', border: '1px solid #DDD', borderCollapse: 'collapse' }}>
                                            <thead>
                                              <tr>
                                                <th style={{ padding: '10px', border: '1px solid #DDD', backgroundColor: '#e8f7fe' }}>#</th>
                                                <th style={{ padding: '10px', border: '1px solid #DDD', backgroundColor: '#e8f7fe' }}>Date</th>
                                                <th style={{ padding: '10px', border: '1px solid #DDD', backgroundColor: '#e8f7fe' }}>IP #</th>
                                                <th style={{ padding: '10px', border: '1px solid #DDD', backgroundColor: '#e8f7fe' }}>Reference</th>
                                                <th style={{ padding: '10px', border: '1px solid #DDD', backgroundColor: '#e8f7fe' }}>Status</th>
                                                <th style={{ padding: '10px', border: '1px solid #DDD', backgroundColor: '#e8f7fe' }}>Reason / Project</th>
                                                <th style={{ padding: '10px', border: '1px solid #DDD', backgroundColor: '#e8f7fe' }}>Total</th>
                                                <th style={{ padding: '10px', border: '1px solid #DDD', backgroundColor: '#e8f7fe' }}> Action</th>
                                              </tr>
                                            </thead>
                                            <tbody>
                                              {
                                                filteredArray1.filter((row1) => isMatchingSupplier(row1)).map((row1, i) => (

                                                  <Row key={row1._id} row={row1} index={i} filterPaid={filterPaid} />
                                                ))
                                              }
                                            </tbody>
                                          </table>


                                        </CardContent>
                                      </Card>
                                    </TabPanel>
                                    <TabPanel value='3' sx={{ height: 'calc(100vh - 230px)', overflow: 'hidden', overflowY: 'auto' }}>
                                      <Card>
                                        <CardContent>
                                          <Box className="no-print" sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 1.5, mb: 1.5 }}>
                                            <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                                              <Button
                                                variant="outlined"
                                                size="small"
                                                startIcon={<LocalPrintshop />}
                                                onClick={handlePrintItemSummary}
                                                sx={{ textTransform: 'none', color: '#093170', borderColor: '#093170', fontWeight: 600 }}
                                              >
                                                Print All Expanded
                                              </Button>
                                              <Button
                                                variant="outlined"
                                                size="small"
                                                startIcon={<Explicit />}
                                                onClick={handleExportItemSummaryExcel}
                                                sx={{ textTransform: 'none', color: '#15803d', borderColor: '#15803d', fontWeight: 600 }}
                                              >
                                                Export Excel
                                              </Button>
                                            </Box>
                                            <TextField
                                              label='search'
                                              id='search4'
                                              value={search4}
                                              variant="standard"
                                              onChange={(e) => setSearch4(e.target.value)}
                                            />
                                          </Box>
                                          <table className="secondTable" style={{ width: '100%', fontSize: '80%', marginBottom: '5px', border: '1px solid #DDD', borderCollapse: 'collapse' }}>
                                            <thead>
                                              <tr>
                                                <th style={{ border: '1px solid #DDD', width: '44px', textAlign: 'center' }}>#</th>
                                                <th style={{ border: '1px solid #DDD' }}>Item / Model</th>
                                                <th style={{ border: '1px solid #DDD', textAlign: 'center' }}>Total Qty</th>
                                                <th style={{ border: '1px solid #DDD', textAlign: 'right' }}>Last / Avg Price ($)</th>
                                                <th style={{ border: '1px solid #DDD', textAlign: 'right' }}>Total Paid (FC)</th>
                                                <th style={{ border: '1px solid #DDD', textAlign: 'right' }}>Total Paid ($)</th>
                                                <th style={{ border: '1px solid #DDD', textAlign: 'right' }}>Total ($)</th>
                                              </tr>
                                            </thead>
                                            <tbody>
                                              {
                                                groupedItemSummary.map((group, i) => {
                                                  const isExpanded = Boolean(expandedItemGroups[group.groupKey]);
                                                  const fmtNum = (n) => Number(n || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
                                                  return (
                                                    <React.Fragment key={group.groupKey}>
                                                      <tr
                                                        onClick={() => toggleItemGroup(group.groupKey)}
                                                        style={{
                                                          cursor: 'pointer',
                                                          backgroundColor: isExpanded ? '#f0f7ff' : '#ffffff',
                                                          transition: 'background-color 0.15s ease'
                                                        }}
                                                      >
                                                        <td style={{ border: '1px solid #DDD', textAlign: 'center', fontWeight: 700, color: '#30368a', whiteSpace: 'nowrap' }}>
                                                          <span style={{ marginRight: '4px', fontSize: '13px' }}>{isExpanded ? '▾' : '▸'}</span>
                                                          {i + 1}
                                                        </td>
                                                        <td style={{ border: '1px solid #DDD' }}>
                                                          <Box sx={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                                            <ItemThumbnail
                                                              itemId={group.itemId}
                                                              initialData={group.data}
                                                              initialType={group.contentType}
                                                            />
                                                            <Box sx={{ display: 'flex', flexDirection: 'column', gap: '3px', flexGrow: 1 }}>
                                                              <Box sx={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                                                                <Typography sx={{ fontSize: '14px', fontWeight: 'bold', color: '#0f172a' }}>
                                                                  {group.displayName}
                                                                </Typography>
                                                                <span
                                                                  style={{
                                                                    fontSize: '11px',
                                                                    fontWeight: 700,
                                                                    padding: '1px 7px',
                                                                    borderRadius: '10px',
                                                                    backgroundColor: '#eef2ff',
                                                                    color: '#30368a',
                                                                    border: '1px solid #c7d2fe'
                                                                  }}
                                                                >
                                                                  {group.entryCount} {group.entryCount === 1 ? 'entry' : 'entries'}
                                                                </span>
                                                              </Box>
                                                              {group.itemDescription && (
                                                                <Typography sx={{ fontSize: '11px', color: 'gray' }}>
                                                                  {group.itemDescription}
                                                                </Typography>
                                                              )}
                                                            </Box>
                                                          </Box>
                                                        </td>
                                                        <td style={{ border: '1px solid #DDD', textAlign: 'center', fontWeight: 700 }}>
                                                          <div>{group.netQty} {group.unitStr}</div>
                                                          {group.returnedQty > 0 && (
                                                            <div style={{ fontSize: '10px', color: '#b91c1c', fontWeight: 600 }}>
                                                              Bought: {group.totalQty} | Ret: -{group.returnedQty}
                                                            </div>
                                                          )}
                                                        </td>
                                                        <td style={{ border: '1px solid #DDD', textAlign: 'right' }}>
                                                          <div>${fmtNum(group.latestPrice)}</div>
                                                          {group.entryCount > 1 && (
                                                            <div style={{ fontSize: '10px', color: '#64748b' }}>Avg: ${fmtNum(group.avgPrice)}</div>
                                                          )}
                                                        </td>
                                                        <td style={{ border: '1px solid #DDD', textAlign: 'right' }}>
                                                          FC {Number(group.totalAmountFC || 0).toLocaleString('en-US')}
                                                        </td>
                                                        <td style={{ border: '1px solid #DDD', textAlign: 'right' }}>
                                                          ${fmtNum(group.totalAmountUSD)}
                                                        </td>
                                                        <td style={{ border: '1px solid #DDD', textAlign: 'right', fontWeight: 700, color: '#093170' }}>
                                                          <div>${fmtNum(group.netConvertedUSD)}</div>
                                                          {group.returnedUSD > 0 && (
                                                            <div style={{ fontSize: '10px', color: '#b91c1c', fontWeight: 600 }}>
                                                              Ret: -${fmtNum(group.returnedUSD)}
                                                            </div>
                                                          )}
                                                        </td>
                                                      </tr>
                                                      <tr>
                                                        <td colSpan={7} style={{ padding: 0, border: isExpanded ? '1px solid #cbd5e1' : 'none', backgroundColor: '#f8fafc' }}>
                                                          <Collapse in={isExpanded} timeout="auto" unmountOnExit>
                                                            <Box sx={{ p: 1.5, pl: 4 }}>
                                                              <Typography sx={{ fontSize: '11.5px', fontWeight: 700, color: '#30368a', mb: 0.8 }}>
                                                                Purchase History — {group.displayName} ({group.entryCount} {group.entryCount === 1 ? 'entry' : 'entries'}, newest first)
                                                              </Typography>
                                                              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '11.5px', backgroundColor: '#ffffff' }}>
                                                                <thead>
                                                                  <tr style={{ backgroundColor: '#e8f1ff' }}>
                                                                    <th style={{ border: '1px solid #cbd5e1', padding: '5px 8px', textAlign: 'left' }}>REF / IP #</th>
                                                                    <th style={{ border: '1px solid #cbd5e1', padding: '5px 8px', textAlign: 'left' }}>DATE</th>
                                                                    <th style={{ border: '1px solid #cbd5e1', padding: '5px 8px', textAlign: 'center' }}>QTY</th>
                                                                    <th style={{ border: '1px solid #cbd5e1', padding: '5px 8px', textAlign: 'right' }}>PRICE ($)</th>
                                                                    <th style={{ border: '1px solid #cbd5e1', padding: '5px 8px', textAlign: 'right' }}>AMOUNT PAID (FC)</th>
                                                                    <th style={{ border: '1px solid #cbd5e1', padding: '5px 8px', textAlign: 'right' }}>RATE</th>
                                                                    <th style={{ border: '1px solid #cbd5e1', padding: '5px 8px', textAlign: 'right' }}>AMOUNT PAID ($)</th>
                                                                    <th style={{ border: '1px solid #cbd5e1', padding: '5px 8px', textAlign: 'right' }}>TOTAL ($)</th>
                                                                  </tr>
                                                                </thead>
                                                                <tbody>
                                                                  {group.entries.map((entry, idx) => (
                                                                    <tr key={`${group.groupKey}-entry-${idx}`}>
                                                                      <td style={{ border: '1px solid #e2e8f0', padding: '4px 8px', fontWeight: 600, color: '#30368a' }}>
                                                                        {entry.ipRef || '—'}
                                                                      </td>
                                                                      <td style={{ border: '1px solid #e2e8f0', padding: '4px 8px' }}>
                                                                        {entry.date ? dayjs(entry.date).format('DD/MM/YYYY') : '—'}
                                                                      </td>
                                                                      <td style={{ border: '1px solid #e2e8f0', padding: '4px 8px', textAlign: 'center' }}>
                                                                        {entry.itemQty} {group.unitStr}
                                                                      </td>
                                                                      <td style={{ border: '1px solid #e2e8f0', padding: '4px 8px', textAlign: 'right' }}>
                                                                        ${fmtNum(entry.itemRate || 0)}
                                                                      </td>
                                                                      <td style={{ border: '1px solid #e2e8f0', padding: '4px 8px', textAlign: 'right' }}>
                                                                        FC {entry.totalAmountFC !== undefined ? Number(entry.totalAmountFC).toLocaleString('en-US') : 0}
                                                                      </td>
                                                                      <td style={{ border: '1px solid #e2e8f0', padding: '4px 8px', textAlign: 'right' }}>
                                                                        {entry.Taux !== undefined ? Number(entry.Taux).toLocaleString('en-US') : 0}
                                                                      </td>
                                                                      <td style={{ border: '1px solid #e2e8f0', padding: '4px 8px', textAlign: 'right' }}>
                                                                        ${fmtNum(entry.totalAmount || 0)}
                                                                      </td>
                                                                      <td style={{ border: '1px solid #e2e8f0', padding: '4px 8px', textAlign: 'right', fontWeight: 700 }}>
                                                                        ${fmtNum(entry.fcConvertToUsdTotal !== undefined ? entry.fcConvertToUsdTotal : (entry.totalAmount || 0))}
                                                                      </td>
                                                                    </tr>
                                                                  ))}
                                                                </tbody>
                                                              </table>
                                                            </Box>
                                                          </Collapse>
                                                        </td>
                                                      </tr>
                                                    </React.Fragment>
                                                  );
                                                })
                                              }
                                            </tbody>
                                          </table>
                                        </CardContent>
                                      </Card>
                                    </TabPanel>
                                    <TabPanel value="4" sx={{ height: 'calc(100vh - 230px)', overflow: 'hidden', overflowY: 'auto' }}>
                                      <Card sx={{ p: 2 }}>
                                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                                          <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
                                            <FormControl size="small" sx={{ minWidth: 160 }}>
                                              <InputLabel id="selectOptions-label">Filter</InputLabel>
                                              <Select
                                                labelId="selectOptions-label"
                                                id="selectOptions"
                                                value={selectOptions}
                                                label="Filter"
                                                onChange={(e) => setSelectOptions(e.target.value)}
                                              >
                                                <MenuItem value="Year">Year</MenuItem>
                                                <MenuItem value="Custom">Custom</MenuItem>
                                                <MenuItem value="All Outstanding">All Outstanding</MenuItem>
                                                <MenuItem value="All">All</MenuItem>
                                              </Select>
                                            </FormControl>

                                            {selectOptions === 'Year' && (
                                              <LocalizationProvider dateAdapter={AdapterDayjs}>
                                                <DatePicker
                                                  views={['year']}
                                                  label="Year"
                                                  value={dayjs(startDate)}
                                                  onChange={(date) => handleChangeDate(date)}
                                                  slotProps={{ textField: { size: 'small' } }}
                                                />
                                              </LocalizationProvider>
                                            )}

                                            {selectOptions === 'Custom' && (
                                              <LocalizationProvider dateAdapter={AdapterDayjs}>
                                                <Box sx={{ display: 'flex', gap: 1 }}>
                                                  <DatePicker
                                                    label="From Date"
                                                    value={dayjs(fromDate)}
                                                    onChange={(date) => handleChangeDateFrom(date)}
                                                    format="DD/MM/YYYY"
                                                    slotProps={{ textField: { size: 'small' } }}
                                                  />
                                                  <DatePicker
                                                    label="To Date"
                                                    value={dayjs(endDate)}
                                                    onChange={(date) => handleChangeDateEnd(date)}
                                                    format="DD/MM/YYYY"
                                                    slotProps={{ textField: { size: 'small' } }}
                                                  />
                                                </Box>
                                              </LocalizationProvider>
                                            )}
                                          </Box>

                                          <Button
                                            variant="contained"
                                            startIcon={<LocalPrintshop />}
                                            onClick={handlePrintStatement}
                                            sx={{ bgcolor: '#30368a', '&:hover': { bgcolor: '#202a5a' } }}
                                          >
                                            Print Statement
                                          </Button>
                                        </Box>

                                        {/* Statement Screen View */}
                                        <Box sx={{ p: 2, bgcolor: 'white', borderRadius: 1 }}>
                                          <table className="secondTable" style={{ width: '100%', fontSize: '80%', marginBottom: '15px', border: '1px solid #DDD', borderCollapse: 'collapse' }}>
                                            <thead>
                                              <tr>
                                                <th colSpan={3} style={{ border: 'none', backgroundColor: 'white', verticalAlign: 'top', textAlign: 'left', padding: '10px' }}>
                                                  <address style={{ fontStyle: 'normal', lineHeight: 1.4 }}>
                                                    <span style={{ fontWeight: 'bold', fontSize: '11px', color: '#666' }}>TO SUPPLIER:</span><br />
                                                    <span style={{ fontWeight: 'bold', fontSize: '16px', color: '#202a5a' }}>{row.storeName.toUpperCase()}</span><br />
                                                    <span style={{ fontSize: '13px', color: '#444' }}>{(typeof row.supplierName === 'string' ? row.supplierName : (row.supplierName?.supplierName || row.supplierName?.name || '')).toUpperCase()}</span><br />
                                                    <span style={{ fontSize: '12px', color: 'gray' }}>{row.address ? row.address.toUpperCase() : ''}</span><br />
                                                    <span style={{ fontSize: '12px', color: 'gray' }}>{row.customerPhone1 || ''}</span>
                                                  </address>
                                                </th>
                                                <th colSpan={3} style={{ border: 'none', backgroundColor: 'white', verticalAlign: 'top', padding: '10px' }}>
                                                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px', border: '1px solid #ddd' }}>
                                                    <thead>
                                                      <tr>
                                                        <th colSpan={2} style={{ backgroundColor: '#202a5a', color: 'white', padding: '6px 10px', textAlign: 'left' }}>Supplier Statement of Accounts</th>
                                                      </tr>
                                                    </thead>
                                                    <tbody>
                                                      <tr>
                                                        <td colSpan={2} style={{ padding: '6px 10px', borderBottom: '1px solid #ddd', textAlign: 'right', fontWeight: 'bold', color: '#555' }}>
                                                          {selectOptions === 'Year' && `${dayjs(new Date(transactionYears, 0, 1)).format('DD/MM/YYYY')} To ${dayjs(new Date(transactionYears, 11, 31)).format('DD/MM/YYYY')}`}
                                                          {selectOptions === 'Custom' && `${dayjs(fromDate).format('DD/MM/YYYY')} To ${dayjs(endDate).format('DD/MM/YYYY')}`}
                                                          {selectOptions === 'All' && 'All Transactions'}
                                                          {selectOptions === 'All Outstanding' && 'All Outstanding Purchases'}
                                                        </td>
                                                      </tr>
                                                      <tr>
                                                        <td style={{ padding: '6px 10px', borderBottom: '1px solid #ddd', backgroundColor: '#f9f9f9' }}>Opening Balance</td>
                                                        <td style={{ padding: '6px 10px', borderBottom: '1px solid #ddd', textAlign: 'right' }}>${openingBalanceTotal.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</td>
                                                      </tr>
                                                      <tr>
                                                        <td style={{ padding: '6px 10px', borderBottom: '1px solid #ddd', backgroundColor: '#f9f9f9' }}>Purchased Amount</td>
                                                        <td style={{ padding: '6px 10px', borderBottom: '1px solid #ddd', textAlign: 'right' }}>${invoicePurchasedTotal.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</td>
                                                      </tr>
                                                      <tr>
                                                        <td style={{ padding: '6px 10px', borderBottom: '1px solid #ddd', backgroundColor: '#f9f9f9' }}>Amount Paid</td>
                                                        <td style={{ padding: '6px 10px', borderBottom: '1px solid #ddd', textAlign: 'right' }}>${paymentPaidTotal.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</td>
                                                      </tr>
                                                      <tr style={{ fontWeight: 'bold' }}>
                                                        <td style={{ padding: '6px 10px', backgroundColor: '#e8f7fe' }}>Balance Due</td>
                                                        <td style={{ padding: '6px 10px', textAlign: 'right', backgroundColor: '#e8f7fe', color: totalBalanceDue > 0 ? '#c62828' : '#2e7d32' }}>${totalBalanceDue.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</td>
                                                      </tr>
                                                    </tbody>
                                                  </table>
                                                </th>
                                              </tr>
                                              <tr>
                                                <th style={{ padding: '10px', border: '1px solid #DDD', backgroundColor: '#e8f7fe', width: '110px' }}>Date</th>
                                                <th style={{ padding: '10px', border: '1px solid #DDD', backgroundColor: '#e8f7fe', width: '130px' }} align="left">Transaction</th>
                                                <th style={{ padding: '10px', border: '1px solid #DDD', backgroundColor: '#e8f7fe' }} align="left">Details</th>
                                                <th style={{ padding: '10px', border: '1px solid #DDD', backgroundColor: '#e8f7fe', width: '120px' }} align="right">Amount ($)</th>
                                                <th style={{ padding: '10px', border: '1px solid #DDD', backgroundColor: '#e8f7fe', width: '120px' }} align="right">Payments ($)</th>
                                                <th style={{ padding: '10px', border: '1px solid #DDD', backgroundColor: '#e8f7fe', width: '130px' }} align="right">Balance ($)</th>
                                              </tr>
                                            </thead>
                                            <tbody>
                                              {statementRows.map((sRow, idx) => (
                                                <tr key={idx} style={sRow.isOpening ? { backgroundColor: '#fffde7', fontStyle: 'italic', fontWeight: 'bold' } : (sRow.isSupplierReturn ? { backgroundColor: '#f0fdf4' } : {})}>
                                                  <td style={{ padding: '8px 10px', border: '1px solid #DDD', textAlign: 'center' }}>
                                                    {dayjs(sRow.date).format('DD/MM/YYYY')}
                                                  </td>
                                                  <td style={{ padding: '8px 10px', border: '1px solid #DDD' }}>
                                                    {sRow.isSupplierReturn ? (
                                                      <span style={{ color: '#15803d', fontWeight: 'bold' }}>
                                                        {sRow.transaction}
                                                      </span>
                                                    ) : !sRow.isOpening ? (
                                                      <span
                                                        onClick={() => handleOpenView(sRow._id)}
                                                        style={{ color: '#30368a', fontWeight: 'bold', cursor: 'pointer', textDecoration: 'underline' }}
                                                      >
                                                        {sRow.transaction}
                                                      </span>
                                                    ) : (
                                                      <span>{sRow.transaction}</span>
                                                    )}
                                                  </td>
                                                  <td style={{ padding: '8px 10px', border: '1px solid #DDD' }}>
                                                    {sRow.details}
                                                  </td>
                                                  <td style={{ padding: '8px 10px', border: '1px solid #DDD', textAlign: 'right', color: sRow.purchaseAmount < 0 ? '#15803d' : undefined, fontWeight: sRow.purchaseAmount < 0 ? 700 : undefined }}>
                                                    {sRow.purchaseAmount > 0
                                                      ? `${sRow.purchaseAmount.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`
                                                      : sRow.purchaseAmount < 0
                                                        ? `-${Math.abs(sRow.purchaseAmount).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`
                                                        : '-'}
                                                  </td>
                                                  <td style={{ padding: '8px 10px', border: '1px solid #DDD', textAlign: 'right' }}>
                                                    {sRow.paidAmount > 0 ? `$${sRow.paidAmount.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}` : '-'}
                                                  </td>
                                                  <td style={{ padding: '8px 10px', border: '1px solid #DDD', textAlign: 'right', fontWeight: 'bold' }}>
                                                    ${sRow.balance.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                                                  </td>
                                                </tr>
                                              ))}
                                              {statementRows.length === 0 && (
                                                <tr>
                                                  <td colSpan={6} style={{ textAlign: 'center', padding: '20px', color: 'gray' }}>
                                                    No statement transactions found for this period.
                                                  </td>
                                                </tr>
                                              )}
                                            </tbody>
                                            <tfoot>
                                              <tr style={{ fontWeight: 'bold', backgroundColor: '#f0f4f8' }}>
                                                <td colSpan={3} style={{ padding: '10px', border: '1px solid #DDD', textAlign: 'right' }}>Totals:</td>
                                                <td style={{ padding: '10px', border: '1px solid #DDD', textAlign: 'right' }}>${invoicePurchasedTotal.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</td>
                                                <td style={{ padding: '10px', border: '1px solid #DDD', textAlign: 'right' }}>${paymentPaidTotal.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</td>
                                                <td style={{ padding: '10px', border: '1px solid #DDD', textAlign: 'right', color: totalBalanceDue > 0 ? '#c62828' : '#2e7d32' }}>${totalBalanceDue.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</td>
                                              </tr>
                                            </tfoot>
                                          </table>
                                        </Box>

                                        {/* Printable Hidden Section */}
                                        <Box hidden>
                                          <table ref={statementPrintRef} className="invoicedetails" style={{ width: '100%', padding: '20px' }}>
                                            <thead>
                                              <tr>
                                                <th style={{ borderBottom: '1px solid black' }}>
                                                  <div className="invoiceTest">
                                                    <PrintHeader branchId={row?.branchId || ""} />
                                                  </div>
                                                </th>
                                              </tr>
                                            </thead>
                                            <tbody>
                                              <tr>
                                                <td>
                                                  <div className="content" style={{ marginTop: '15px', marginBottom: '20px' }}>
                                                    <table className="secondTable" style={{ width: '100%', fontSize: '11px', border: '1px solid #DDD', borderCollapse: 'collapse' }}>
                                                      <thead>
                                                        <tr>
                                                          <th colSpan={3} style={{ border: 'none', backgroundColor: 'white', verticalAlign: 'top', textAlign: 'left', padding: '10px' }}>
                                                            <address style={{ fontStyle: 'normal', lineHeight: 1.4 }}>
                                                              <span style={{ fontWeight: 'bold', fontSize: '11px', color: '#666' }}>TO SUPPLIER:</span><br />
                                                              <span style={{ fontWeight: 'bold', fontSize: '15px', color: '#000' }}>{row.storeName.toUpperCase()}</span><br />
                                                              <span style={{ fontSize: '12px', color: '#333' }}>{(typeof row.supplierName === 'string' ? row.supplierName : (row.supplierName?.supplierName || row.supplierName?.name || '')).toUpperCase()}</span><br />
                                                              <span style={{ fontSize: '11px', color: 'gray' }}>{row.address ? row.address.toUpperCase() : ''}</span><br />
                                                              <span style={{ fontSize: '11px', color: 'gray' }}>{row.customerPhone1 || ''}</span>
                                                            </address>
                                                          </th>
                                                          <th colSpan={3} style={{ border: 'none', backgroundColor: 'white', verticalAlign: 'top', padding: '10px' }}>
                                                            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '11px', border: '1px solid #000' }}>
                                                              <thead>
                                                                <tr>
                                                                  <th colSpan={2} style={{ backgroundColor: '#202a5a', color: 'white', padding: '5px 8px', textAlign: 'left' }}>Supplier Statement of Accounts</th>
                                                                </tr>
                                                              </thead>
                                                              <tbody>
                                                                <tr>
                                                                  <td colSpan={2} style={{ padding: '5px 8px', borderBottom: '1px solid #000', textAlign: 'right', fontWeight: 'bold' }}>
                                                                    {selectOptions === 'Year' && `${dayjs(new Date(transactionYears, 0, 1)).format('DD/MM/YYYY')} To ${dayjs(new Date(transactionYears, 11, 31)).format('DD/MM/YYYY')}`}
                                                                    {selectOptions === 'Custom' && `${dayjs(fromDate).format('DD/MM/YYYY')} To ${dayjs(endDate).format('DD/MM/YYYY')}`}
                                                                    {selectOptions === 'All' && 'All Transactions'}
                                                                    {selectOptions === 'All Outstanding' && 'All Outstanding Purchases'}
                                                                  </td>
                                                                </tr>
                                                                <tr>
                                                                  <td style={{ padding: '4px 8px', borderBottom: '1px solid #ddd' }}>Opening Balance</td>
                                                                  <td style={{ padding: '4px 8px', borderBottom: '1px solid #ddd', textAlign: 'right' }}>${openingBalanceTotal.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</td>
                                                                </tr>
                                                                <tr>
                                                                  <td style={{ padding: '4px 8px', borderBottom: '1px solid #ddd' }}>Purchased Amount</td>
                                                                  <td style={{ padding: '4px 8px', borderBottom: '1px solid #ddd', textAlign: 'right' }}>${invoicePurchasedTotal.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</td>
                                                                </tr>
                                                                <tr>
                                                                  <td style={{ padding: '4px 8px', borderBottom: '1px solid #ddd' }}>Amount Paid</td>
                                                                  <td style={{ padding: '4px 8px', borderBottom: '1px solid #ddd', textAlign: 'right' }}>${paymentPaidTotal.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</td>
                                                                </tr>
                                                                <tr style={{ fontWeight: 'bold' }}>
                                                                  <td style={{ padding: '5px 8px', backgroundColor: '#e8f7fe' }}>Balance Due</td>
                                                                  <td style={{ padding: '5px 8px', textAlign: 'right', backgroundColor: '#e8f7fe' }}>${totalBalanceDue.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</td>
                                                                </tr>
                                                              </tbody>
                                                            </table>
                                                          </th>
                                                        </tr>
                                                        <tr>
                                                          <th style={{ padding: '8px', border: '1px solid #000', backgroundColor: '#e8f7fe', width: '90px' }}>Date</th>
                                                          <th style={{ padding: '8px', border: '1px solid #000', backgroundColor: '#e8f7fe', width: '120px' }} align="left">Transaction</th>
                                                          <th style={{ padding: '8px', border: '1px solid #000', backgroundColor: '#e8f7fe' }} align="left">Details</th>
                                                          <th style={{ padding: '8px', border: '1px solid #000', backgroundColor: '#e8f7fe', width: '100px' }} align="right">Amount ($)</th>
                                                          <th style={{ padding: '8px', border: '1px solid #000', backgroundColor: '#e8f7fe', width: '100px' }} align="right">Payments ($)</th>
                                                          <th style={{ padding: '8px', border: '1px solid #000', backgroundColor: '#e8f7fe', width: '110px' }} align="right">Balance ($)</th>
                                                        </tr>
                                                      </thead>
                                                      <tbody>
                                                        {statementRows.map((sRow, idx) => (
                                                          <tr key={idx} style={sRow.isOpening ? { backgroundColor: '#fffde7', fontStyle: 'italic', fontWeight: 'bold' } : (sRow.isSupplierReturn ? { backgroundColor: '#f0fdf4' } : {})}>
                                                            <td style={{ padding: '6px 8px', border: '1px solid #000', textAlign: 'center' }}>
                                                              {dayjs(sRow.date).format('DD/MM/YYYY')}
                                                            </td>
                                                            <td style={{ padding: '6px 8px', border: '1px solid #000', fontWeight: sRow.isSupplierReturn ? 'bold' : undefined }}>
                                                              {sRow.transaction}
                                                            </td>
                                                            <td style={{ padding: '6px 8px', border: '1px solid #000' }}>
                                                              {sRow.details}
                                                            </td>
                                                            <td style={{ padding: '6px 8px', border: '1px solid #000', textAlign: 'right', color: sRow.purchaseAmount < 0 ? '#15803d' : undefined }}>
                                                              {sRow.purchaseAmount > 0
                                                                ? `${sRow.purchaseAmount.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`
                                                                : sRow.purchaseAmount < 0
                                                                  ? `-${Math.abs(sRow.purchaseAmount).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`
                                                                  : '-'}
                                                            </td>
                                                            <td style={{ padding: '6px 8px', border: '1px solid #000', textAlign: 'right' }}>
                                                              {sRow.paidAmount > 0 ? `$${sRow.paidAmount.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}` : '-'}
                                                            </td>
                                                            <td style={{ padding: '6px 8px', border: '1px solid #000', textAlign: 'right', fontWeight: 'bold' }}>
                                                              ${sRow.balance.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                                                            </td>
                                                          </tr>
                                                        ))}
                                                      </tbody>
                                                      <tfoot>
                                                        <tr style={{ fontWeight: 'bold', backgroundColor: '#f0f4f8' }}>
                                                          <td colSpan={3} style={{ padding: '8px', border: '1px solid #000', textAlign: 'right' }}>Balance Due:</td>
                                                          <td style={{ padding: '8px', border: '1px solid #000', textAlign: 'right' }}>${invoicePurchasedTotal.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</td>
                                                          <td style={{ padding: '8px', border: '1px solid #000', textAlign: 'right' }}>${paymentPaidTotal.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</td>
                                                          <td style={{ padding: '8px', border: '1px solid #000', textAlign: 'right' }}>${totalBalanceDue.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</td>
                                                        </tr>
                                                      </tfoot>
                                                    </table>
                                                  </div>
                                                </td>
                                              </tr>
                                            </tbody>
                                            <tfoot>
                                              <tr>
                                                <td>
                                                  <div style={{ marginTop: '20px' }}>
                                                    <PrintFooter branchId={row?.branchId || ""} />
                                                  </div>
                                                </td>
                                              </tr>
                                            </tfoot>
                                          </table>
                                        </Box>
                                      </Card>
                                    </TabPanel>
                                  </TabContext>
                                  {/* Always-Mounted Printable ITEM-SUMMARY Container (Rule 197: Outside TabContext so ref.current is never null on any tab) */}
<div style={{ display: 'none' }}>
                                            <div ref={itemSummaryPrintRef} className="item-summary-print-root" style={{ width: '100%', padding: '8px 12px', backgroundColor: '#ffffff', color: '#0f172a', fontFamily: 'Arial, sans-serif' }}>
                                              <PrintHeader branchId={row?.branchId || ''} />
                                              <div style={{ borderTop: '2px solid #093170', borderBottom: '1px solid #cbd5e1', padding: '8px 0', margin: '10px 0 14px 0', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
                                                <div>
                                                  <div style={{ fontSize: '15px', fontWeight: 800, color: '#093170', letterSpacing: '0.4px' }}>
                                                    SUPPLIER ITEM-SUMMARY — FULL PURCHASE HISTORY
                                                  </div>
                                                  <div style={{ fontSize: '12px', fontWeight: 700, color: '#1e293b', marginTop: '2px' }}>
                                                    SUPPLIER: {String(row.storeName || StoreName || '').toUpperCase()}
                                                  </div>
                                                  {search4 && String(search4).trim() && (
                                                    <div style={{ fontSize: '10px', color: '#64748b', marginTop: '2px' }}>
                                                      Filter Applied: "{search4}"
                                                    </div>
                                                  )}
                                                </div>
                                                <div style={{ textAlign: 'right', fontSize: '10.5px', color: '#475569' }}>
                                                  <div><strong>Date:</strong> {dayjs().format('DD/MM/YYYY')}</div>
                                                  <div><strong>Items:</strong> {groupedItemSummary.length} &nbsp;|&nbsp; <strong>Entries:</strong> {groupedItemSummary.reduce((s, g) => s + g.entryCount, 0)}</div>
                                                </div>
                                              </div>

                                              {groupedItemSummary.map((group, gIdx) => {
                                                const fmtPrintNum = (n) => Number(n || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
                                                return (
                                                  <div key={`print-${group.groupKey}`} style={{ marginBottom: '14px' }}>
                                                    <div
                                                      className="item-summary-print-group-header"
                                                      style={{
                                                        backgroundColor: '#e8f1ff',
                                                        border: '1px solid #93c5fd',
                                                        borderBottom: 'none',
                                                        padding: '6px 10px',
                                                        display: 'flex',
                                                        justifyContent: 'space-between',
                                                        alignItems: 'center',
                                                        fontSize: '11px'
                                                      }}
                                                    >
                                                      <div>
                                                        <strong style={{ color: '#093170' }}>{gIdx + 1}. {group.displayName}</strong>
                                                        {group.itemDescription ? <span style={{ color: '#475569', marginLeft: '6px' }}>({group.itemDescription})</span> : null}
                                                        <span style={{ marginLeft: '8px', fontSize: '10px', fontWeight: 700, color: '#30368a' }}>
                                                          [{group.entryCount} {group.entryCount === 1 ? 'entry' : 'entries'}]
                                                        </span>
                                                      </div>
                                                      <div style={{ fontWeight: 700, color: '#093170', whiteSpace: 'nowrap' }}>
                                                        Qty: {group.totalQty} {group.unitStr} &nbsp;|&nbsp; Last: ${fmtPrintNum(group.latestPrice)} &nbsp;|&nbsp; Total: ${fmtPrintNum(group.totalConvertedUSD)}
                                                      </div>
                                                    </div>
                                                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '10px' }}>
                                                      <thead>
                                                        <tr style={{ backgroundColor: '#f8fafc' }}>
                                                          <th style={{ border: '1px solid #cbd5e1', padding: '4px 6px', textAlign: 'left' }}>REF / IP #</th>
                                                          <th style={{ border: '1px solid #cbd5e1', padding: '4px 6px', textAlign: 'left' }}>DATE</th>
                                                          <th style={{ border: '1px solid #cbd5e1', padding: '4px 6px', textAlign: 'center' }}>QTY</th>
                                                          <th style={{ border: '1px solid #cbd5e1', padding: '4px 6px', textAlign: 'right' }}>PRICE ($)</th>
                                                          <th style={{ border: '1px solid #cbd5e1', padding: '4px 6px', textAlign: 'right' }}>AMOUNT PAID (FC)</th>
                                                          <th style={{ border: '1px solid #cbd5e1', padding: '4px 6px', textAlign: 'right' }}>RATE</th>
                                                          <th style={{ border: '1px solid #cbd5e1', padding: '4px 6px', textAlign: 'right' }}>AMOUNT PAID ($)</th>
                                                          <th style={{ border: '1px solid #cbd5e1', padding: '4px 6px', textAlign: 'right' }}>TOTAL ($)</th>
                                                        </tr>
                                                      </thead>
                                                      <tbody>
                                                        {group.entries.map((entry, eIdx) => (
                                                          <tr key={`print-${group.groupKey}-e-${eIdx}`}>
                                                            <td style={{ border: '1px solid #cbd5e1', padding: '3px 6px', fontWeight: 600, color: '#30368a' }}>{entry.ipRef || '—'}</td>
                                                            <td style={{ border: '1px solid #cbd5e1', padding: '3px 6px' }}>{entry.date ? dayjs(entry.date).format('DD/MM/YYYY') : '—'}</td>
                                                            <td style={{ border: '1px solid #cbd5e1', padding: '3px 6px', textAlign: 'center' }}>{entry.itemQty} {group.unitStr}</td>
                                                            <td style={{ border: '1px solid #cbd5e1', padding: '3px 6px', textAlign: 'right' }}>${fmtPrintNum(entry.itemRate || 0)}</td>
                                                            <td style={{ border: '1px solid #cbd5e1', padding: '3px 6px', textAlign: 'right' }}>FC {entry.totalAmountFC !== undefined ? Number(entry.totalAmountFC).toLocaleString('en-US') : 0}</td>
                                                            <td style={{ border: '1px solid #cbd5e1', padding: '3px 6px', textAlign: 'right' }}>{entry.Taux !== undefined ? Number(entry.Taux).toLocaleString('en-US') : 0}</td>
                                                            <td style={{ border: '1px solid #cbd5e1', padding: '3px 6px', textAlign: 'right' }}>${fmtPrintNum(entry.totalAmount || 0)}</td>
                                                            <td style={{ border: '1px solid #cbd5e1', padding: '3px 6px', textAlign: 'right', fontWeight: 700 }}>${fmtPrintNum(entry.fcConvertToUsdTotal !== undefined ? entry.fcConvertToUsdTotal : (entry.totalAmount || 0))}</td>
                                                          </tr>
                                                        ))}
                                                      </tbody>
                                                    </table>
                                                  </div>
                                                );
                                              })}

                                              {(() => {
                                                const fmtPrintNum = (n) => Number(n || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
                                                const sumFC = groupedItemSummary.reduce((s, g) => s + g.totalAmountFC, 0);
                                                const sumPaidUSD = groupedItemSummary.reduce((s, g) => s + g.totalAmountUSD, 0);
                                                const sumTotalUSD = groupedItemSummary.reduce((s, g) => s + g.totalConvertedUSD, 0);
                                                const sumQty = Math.round((groupedItemSummary.reduce((s, g) => s + g.totalQty, 0) + Number.EPSILON) * 100) / 100;
                                                return (
                                                  <div style={{ marginTop: '14px', padding: '8px 12px', backgroundColor: '#f1f5f9', border: '1.5px solid #093170', display: 'flex', justifyContent: 'space-between', fontSize: '11px', fontWeight: 800, color: '#093170', pageBreakInside: 'avoid', breakInside: 'avoid' }}>
                                                    <span>GRAND TOTAL ({groupedItemSummary.length} Items / {groupedItemSummary.reduce((s, g) => s + g.entryCount, 0)} Entries)</span>
                                                    <span>Qty: {sumQty} &nbsp;|&nbsp; Paid FC: FC {Number(sumFC).toLocaleString('en-US')} &nbsp;|&nbsp; Paid $: ${fmtPrintNum(sumPaidUSD)} &nbsp;|&nbsp; Total: ${fmtPrintNum(sumTotalUSD)}</span>
                                                  </div>
                                                );
                                              })()}

                                              <div style={{ marginTop: '20px' }}>
                                                <PrintFooter branchId={row?.branchId || ''} />
                                              </div>
                                            </div>
                                          </div>
                                </Box>


                              </div>
                            ))
                            }
                            <div />
                          </div>
                        </div>

                      </Grid>
                      {show === 2 ?
                        <Grid item xs={3}>
                          <div className='itemInfoContainer'>
                            <div style={{ padding: '10px' }}>
                              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
                                <p>COMMENTS</p>
                                <ViewTooltip title="Close" placement='left'>
                                  <IconButton onClick={() => handleShow(1)} style={{ position: 'relative', float: 'right' }}>
                                    <Close style={{ color: '#202a5a' }} />
                                  </IconButton>
                                </ViewTooltip>
                              </div>
                              <form onSubmit={handleSubmitEdit}>
                                <Grid container style={{ alignItems: 'center' }} spacing={1}>
                                  <Grid item xs={12}>
                                    <TextField
                                      required
                                      id='comments'
                                      name='comments'
                                      multiline
                                      rows={4}
                                      value={reason}
                                      onChange={(e) => {
      const target = e.target;
      const start = target && typeof target.selectionStart === 'number' ? target.selectionStart : null;
      const end = target && typeof target.selectionEnd === 'number' ? target.selectionEnd : null;
      setReason(target.value.toUpperCase());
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
                                      label='Comments'
                                      sx={{ width: '100%', backgroundColor: 'white' }}
                                    />
                                  </Grid>
                                  <Grid item xs={12}>
                                    <button type='submit' style={{ width: '100%' }} className='btnCustomer6'>Save</button>
                                  </Grid>
                                </Grid>

                              </form>
                              <hr />
                            </div>
                            <div style={{ height: '355px', overflow: 'hidden', overflowY: 'scroll', width: '100%' }}>
                              <div style={{ padding: '10px' }}>
                                <table style={{ width: '100%' }}>
                                  <tbody>
                                    {Comments1.map((Item) => (
                                      <tr key={Item._id}>
                                        <td style={{ width: '100%', borderBottom: '1px solid black' }}>
                                          {Item.dateComment ? dayjs(Item.dateComment).format('DD/MM') : ''} {Item.CommentInfo.person + ': ' + Item.CommentInfo.reason}
                                        </td>
                                      </tr>
                                    ))}
                                  </tbody>
                                </table>
                              </div>
                            </div>
                          </div>
                        </Grid> : ""}
                      {show === 3 ?
                        <Grid item xs={3}>
                          <div className='itemInfoContainer'>
                            <div style={{ padding: '20px' }}>
                              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
                                <p>HISTORY</p>
                                <ViewTooltip title="Close" placement='bottom'>
                                  <IconButton onClick={() => handleShow(1)} style={{ position: 'relative', float: 'right' }}>
                                    <Close style={{ color: '#202a5a' }} />
                                  </IconButton>
                                </ViewTooltip>
                              </div>
                              <br />

                            </div>
                            <div style={{ height: '518px', overflow: 'hidden', overflowY: 'scroll', width: '100%' }}>
                              <div style={{ padding: '10px' }}>
                                {
                                  item.filter((row) => row._id === id).map((row) => (
                                    <p key={row._id}>
                                      {
                                        row.Creates !== undefined ? <span>{row.Creates.person + ' on ' + row.Creates.dateComment}: {row.Creates.item}</span> : ''
                                      }
                                    </p>
                                  ))
                                }
                                {
                                  notification.map((row) => (
                                    <p key={row._id}>
                                      <span>{row.person + ' on ' + dayjs(row.dateNotification).format('DD/MMMM')}: {row.reason}</span>
                                    </p>
                                  ))
                                }
                              </div>
                            </div>
                          </div>
                        </Grid> : ""}
                    </Grid> </div>
                </div>)}
          </Container>
        </Box>
      </Box>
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
        open={openView}
        onClose={handleCloseView}
        aria-labelledby="modal-modal-title"
        aria-describedby="modal-modal-description"
      >
        <Box sx={{ ...style, width: 900 }}>
          <ViewTooltip title="Close" placement='left'>
            <IconButton onClick={handleCloseView} style={{ position: 'relative', float: 'right' }}>
              <Close style={{ color: '#202a5a' }} />
            </IconButton>
          </ViewTooltip>
          {
            itemPurchaseView !== null ?
              <div>
                <Typography id="modal-modal-title" variant="h6" component="h2">
                  <span>{itemPurchaseView.Create.person} </span><span>IP-{itemPurchaseView.itemPurchaseNumber}</span> on <span>{itemPurchaseView.Create.dateComment}</span>
                </Typography>
                <Grid container style={{ alignItems: 'center', padding: '15px' }} spacing={2}>

                  <Grid container style={{ alignItems: 'center' }} spacing={2}>

                    <Grid item xs={12}>
                      <Box sx={{ height: 600, width: '100%' }}>
                        <Table style={{ marginBottom: '5px' }}>
                          <TableBody>
                            <TableRow>
                              <TableCell>Expense Date</TableCell>
                              <TableCell colSpan={3}>{dayjs(itemPurchaseView.itemPurchaseDate).format('DD/MM/YYYY')}</TableCell>
                            </TableRow>
                            <TableRow>
                              <TableCell>Description</TableCell>
                              <TableCell colSpan={3}>{getPurchaseReasonDisplay(itemPurchaseView, projectsList)}</TableCell>
                            </TableRow>
                            <TableRow>
                              <TableCell>Reference</TableCell>
                              <TableCell colSpan={3}>{itemPurchaseView.manufacturer + ' / ' + itemPurchaseView.manufacturerNumber}</TableCell>
                            </TableRow>
                            <TableRow>
                              <TableCell>Note</TableCell>
                              <TableCell colSpan={3}>{itemPurchaseView.note}</TableCell>
                            </TableRow>
                          </TableBody>
                        </Table>
                        <TableContainer sx={{ maxHeight: 400, marginBottom: '5px' }}>
                          <Table aria-label="collapsible table" stickyHeader>
                            <TableHead>
                              <TableRow>
                                <TableCell>#</TableCell>
                                <TableCell>Item</TableCell>
                                <TableCell>Description</TableCell>
                                <TableCell>Qty</TableCell>
                                <TableCell>Price($)</TableCell>
                                <TableCell>Amount Paid(FC)</TableCell>
                                <TableCell>Rate </TableCell>
                                <TableCell>Amount Paid($)</TableCell>
                                <TableCell>Total($)</TableCell>
                              </TableRow>
                            </TableHead>
                            <TableBody>
                              {
                                itemPurchaseView.items.filter(row => parseFloat(row.itemQty) > 0).map((row, i) => {
                                  const dName = getItemDisplayName(row);
                                  const iId = getItemId(row);
                                  return (
                                    <TableRow key={row.idRow || i}>
                                      <TableCell sx={id === iId ? { backgroundColor: '#202a5a', color: 'white' } : null}>{i + 1}</TableCell>
                                      <TableCell sx={id === iId ? { backgroundColor: '#202a5a', color: 'white' } : null}>{dName || row.newDescription || '—'}</TableCell>
                                      <TableCell sx={id === iId ? { backgroundColor: '#202a5a', color: 'white' } : null}>{row.itemDescription}</TableCell>
                                      <TableCell sx={id === iId ? { backgroundColor: '#202a5a', color: 'white' } : null}>{row.itemQty}</TableCell>
                                      <TableCell sx={id === iId ? { backgroundColor: '#202a5a', color: 'white' } : null}>{parseFloat(row.itemRate || 0).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</TableCell>
                                      <TableCell sx={id === iId ? { backgroundColor: '#202a5a', color: 'white' } : null}>FC{row.totalAmountFC !== undefined ? parseFloat(row.totalAmountFC).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',') : 0}</TableCell>
                                      <TableCell sx={id === iId ? { backgroundColor: '#202a5a', color: 'white' } : null}>{row.Taux !== undefined ? parseFloat(row.Taux).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',') : 0}</TableCell>
                                      <TableCell sx={id === iId ? { backgroundColor: '#202a5a', color: 'white' } : null}>${parseFloat(row.totalAmount || 0).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</TableCell>
                                      <TableCell sx={id === iId ? { backgroundColor: '#202a5a', color: 'white' } : null}>{row.fcConvertToUsdTotal !== undefined ? parseFloat(row.fcConvertToUsdTotal).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',') : 0}</TableCell>
                                    </TableRow>
                                  );
                                })
                              }
                            </TableBody>
                          </Table>
                        </TableContainer>
                        <Table>
                          <TableBody>
                            <TableRow>
                              <TableCell colSpan={2}>Total</TableCell>
                              <TableCell colSpan={2} sx={{ textAlign: 'right' }}>FC{itemPurchaseView.totalFC !== undefined ? parseFloat(itemPurchaseView.totalFC).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',') : 0}</TableCell>
                              <TableCell colSpan={2} sx={{ textAlign: 'right' }}>${itemPurchaseView.total.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</TableCell>
                              <TableCell colSpan={2} sx={{ textAlign: 'right' }}>${itemPurchaseView.totalUSD !== undefined ? parseFloat(itemPurchaseView.totalUSD).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',') : 0}</TableCell>
                            </TableRow>
                          </TableBody>
                        </Table>
                      </Box>
                    </Grid>
                  </Grid>
                </Grid>
              </div>
              : null
          }

        </Box>
      </Modal>
    </div>
  )
}

export default SupplierViewInformation
