import React, { useCallback, useEffect, useState } from 'react'
import SidebarDash1 from '../../../component/SidebarDash1';
import '../../view.css'
import '../Chartview.css'
import SearchIcon from '@mui/icons-material/Search';
import NotificationsNoneIcon from '@mui/icons-material/NotificationsNone';
import DeleteIcon from '@mui/icons-material/Delete';
import { Backdrop, MenuItem, Grid, IconButton, Paper, TableContainer, TextField, FormControl, FormControlLabel, Checkbox, InputLabel, Select, Typography, Autocomplete, Modal, Box, styled, OutlinedInput, InputAdornment, Divider } from '@mui/material';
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
import { ENDPOINT_URL } from '../../../apiConfig';
import { Add, DragIndicatorRounded, Edit, RemoveCircleOutline } from '@mui/icons-material';
import { useNavigate, useParams, Navigate, NavLink } from 'react-router-dom';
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
import ItemFormView2 from '../ItemView/ItemFormView2';
import ItemUpdateView2 from '../ItemView/ItemUpdateView2';
import numberToWords from 'number-to-words'
import { DragDropContext, Draggable, Droppable } from "react-beautiful-dnd";
import MessageAdminView from '../../MessageAdminView';
import NotificationVIewInfo from '../../NotificationVIewInfo';
import { CoverLetterEditor } from '../../../component/CoverLetterSection';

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
function EstimateViewConvertToInvoice() {
  let { id } = useParams();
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

  const [customerName, setCustomerName] = useState({});
  const [customerName1, setCustomerName1] = useState('');
  const [estimateName, setEstimateName] = useState("");
  const [estimateSubject, setEstimateSubject] = useState("");
  const [Ref, setRef] = useState({});
  const [inputValue, setInputValue] = React.useState('');
  const [estimateDefect, setEstimateDefect] = useState("");
  const [items, SetItems] = useState([]);
  const [subTotal, setSubTotal] = useState(0);
  const [total, setTotal] = useState(0);
  const [adjustment, setAdjustment] = useState('Adjustment')
  const [adjustmentNumber, setAdjustmentNumber] = useState(0)
  const [totalInvoice, setTotalInvoice] = useState(0);
  const [CheckTvA, setCheckTvA] = useState(false);
  const [tax, setTax] = useState(0);
  const [shipping, setShipping] = useState(0);
  const [balanceDue, setBalanceDue] = useState(0);
  const [totalW, setTotalW] = useState("");
  const invoiceDate = dayjs(Date());
  const [invoiceDueDate, setDueDate] = useState('');
  const [invoiceNumber, setInvoiceNumber] = useState(0);
  const [noteInfo, setNoteInfo] = useState("");
  const invoiceName = "INV-" + String(invoiceNumber).padStart(6, '0')
  const [note, setNote] = useState("Thanks For your Business.");
  const [terms, setTerms] = useState("QUOTE VALID FOR 30 DAYS (SUBJECT TO STOCK/MARKET CHANGES). PAYMENT: 40% DEPOSIT / 50% MID-PROJECT / 10% UPON COMPLETION. ALL MATERIAL SALES ARE FINAL. WE ARE NOT RESPONSIBLE FOR LOSS, THEFT, OR DAMAGE CAUSED BY DEFECTIVE PARTS OR EXTERNAL FACTORS.");
  const [sourceBranchId, setSourceBranchId] = useState('');
  const [includeLetter, setIncludeLetter] = useState(false);
  const [attachedLetter, setAttachedLetter] = useState('');
  const [ItemInformation, setItemInformation] = useState([]);
  useEffect(() => {
    const fetchlastNumber = async () => {
      try {
        const res = await axios.get(`${ENDPOINT_URL}/get-last-saved-invoice`)
        setInvoiceNumber((parseInt(res.data?.data?.invoiceNumber || res.data?.invoiceNumber || 0)) + 1)
      } catch (error) {
        console.error('Error fetching data:', error);
      }
    }
    fetchlastNumber()
  }, [])
  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await axios.get(`${ENDPOINT_URL}/get-estimation/${id}`)
        setCustomerName(res.data.data.customerName);
        setEstimateDefect(res.data.data.estimateDefect);
        setCustomerName1(res.data.data.customerName.customerName);
        setEstimateSubject(res.data.data.estimateSubject);
        SetItems(res.data.data.items.map(item => {
          // Back-calculate the exact rate from the stored amount, quantity, and discount
          // This ensures the invoice always uses the rate that was actually typed in the quotation
          const discount = Number(item.itemDiscount) || 0;
          const qty = Number(item.itemQty) || 0;
          const amount = Number(item.itemAmount) || 0;
          const discountFactor = discount > 0 ? (1 - discount / 100) : 1;
          const totalBeforeDiscount = discountFactor > 0 && amount > 0 ? amount / discountFactor : amount;
          const calculatedRate = qty > 0 && amount > 0
            ? Math.round((totalBeforeDiscount / qty) * 100) / 100
            : (item.itemRate || 0);
          let itemNameObj = item.itemName;
          const hasDesc = Boolean(item.itemDescription && String(item.itemDescription).trim() !== '');
          const hasItemName = Boolean(itemNameObj && (typeof itemNameObj === 'string' ? itemNameObj.trim() !== '' && itemNameObj.trim().toLowerCase() !== 'empty' : (itemNameObj.itemName && String(itemNameObj.itemName).trim() !== '' && String(itemNameObj.itemName).trim().toLowerCase() !== 'empty')));
          if (hasDesc && !hasItemName) {
            itemNameObj = {
              _id: (typeof itemNameObj === 'object' ? itemNameObj?._id : '') || '',
              itemName: 'empty'
            };
          }
          return { ...item, itemName: itemNameObj, itemRate: calculatedRate };
        }));
        setSubTotal(res.data.data.subTotal);
        setCheckTvA(Boolean(res.data.data.CheckTvA || Number(res.data.data.tax || 0) > 0));
        setTax(Number(res.data.data.tax || 0));
        setTotal(0);
        setRef(res.data.data.Ref);
        setEstimateDefect(res.data.data.estimateDefect);
        setShipping(Number(res.data.data.shipping || 0));
        setSourceBranchId(res.data.data.branchId || '');
        setIncludeLetter(Boolean(res.data.data.includeLetter));
        setAttachedLetter(res.data.data.attachedLetter || '');
        setAdjustment(res.data.data.adjustment);
        setAdjustmentNumber(Number(res.data?.data?.adjustmentNumber || res.data?.adjustmentNumber || 0));
        setEstimateName(res.data.data.estimateName);
        setNoteInfo(res.data.data.noteInfo);
      } catch (error) {
        console.error('Error fetching data:', error);
      }
    }
    fetchData()
  }, [])

  const dateComment = new Date()

  useEffect(() => {
    const fetchItem = async () => {
      try {
        const res = await axios.get(`${ENDPOINT_URL}/item`)
        setItemInformation(res.data.data.reverse())
      } catch (error) {
        console.error('Error fetching data:', error);
      }
    }
    fetchItem()
  }, [])
  const handleChangeItem = (idRow, newValue) => {
    const selectedOptions = newValue
    SetItems(items => items.map((row) => row.idRow === idRow ? {
      ...row,
      itemName: {
        _id: selectedOptions?._id,
        itemName: selectedOptions?.itemName,
      },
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
  useEffect(() => {
    const fetchCustomer = async () => {
      if (customerName && customerName._id) {
        try {
          const res = await axios.get(`${ENDPOINT_URL}/get-customer/${customerName._id}`)
          if (res.data.data.paymentTerms === "Net 3") {
            const currentDate = new Date();
            currentDate.setDate(currentDate.getDate() + 3);
            setDueDate(currentDate)
          } else if (res.data.data.paymentTerms === "Net 10") {
            const currentDate = new Date();
            currentDate.setDate(currentDate.getDate() + 10);
            setDueDate(currentDate)
          } else if (res.data.data.paymentTerms === "Net 15") {
            const currentDate = new Date();
            currentDate.setDate(currentDate.getDate() + 15);
            setDueDate(currentDate)
          } else if (res.data.data.paymentTerms === "Net 20") {
            const currentDate = new Date();
            currentDate.setDate(currentDate.getDate() + 20);
            setDueDate(currentDate)
          } else if (res.data.data.paymentTerms === "Net 25") {
            const currentDate = new Date();
            currentDate.setDate(currentDate.getDate() + 25);
            setDueDate(currentDate)
          } else if (res.data.data.paymentTerms === "Due end of the month") {
            const currentDate = new Date();
            currentDate.setDate(currentDate.getMonth() + 1);
            currentDate.setDate(0);
            setDueDate(currentDate);
          } else if (res.data.data.paymentTerms === "Due on Receipt") {
            const currentDate = new Date();
            setDueDate(currentDate)
          }
        } catch (error) {
          console.error('Error fetching data:', error);
        }
      }
    }
    fetchCustomer()
  }, [customerName])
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

  const status = 'Converted';
  const handleSubmitUpdateStatus = async (ReferenceInfo2) => {
    const data = {
      status,
      ReferenceName: ReferenceInfo2,
      convertedTo: 'Invoice',
      convertedRef: ReferenceInfo2
    };
    try {
      await axios.put(`${ENDPOINT_URL}/update-estimation/${id}`, data)
    } catch (error) {
      console.error('Error fetching data:', error);
    }
  }
  useEffect(() => {
    const result1 = items.reduce((sum, row) => sum + row.itemAmount, 0)
    setSubTotal(result1.toFixed(2))
    const computedTax = CheckTvA ? Math.round((result1 * 0.16) * 100) / 100 : 0;
    setTax(computedTax);
    let newTotal = Math.round((Number(result1) + Number(shipping) + Number(adjustmentNumber) + computedTax) * 100) / 100
    setTotalInvoice(newTotal)
    let newBalance = Math.round((newTotal - (parseFloat(total) || 0)) * 100) / 100
    setBalanceDue(newBalance)
  })
  useEffect(() => {
    if (totalInvoice) {
      const wholePart = Math.floor(totalInvoice)
      const fractionalPart = (totalInvoice % 1).toFixed(2).split('.')[1];
      const wholeWords = numberToWords.toWords(wholePart)
      const fractionalWords = numberToWords.toWords(fractionalPart)
      setTotalW(`${wholeWords} and ${fractionalWords} cents`)
    }
  }, [totalInvoice])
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
  const [ErrorOpenModal, setErrorOpenModal] = useState(false);

  const handleOpen = () => {
    setLoadingOpenModal(true);
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
    }, 200)
  }
  const handleError = () => {
    setErrorOpenModal(true);
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
    }, 200)
  }

  const handleClose = () => {
    setLoadingOpenModal(false);
    navigate(-1);
  }
  const handleCloseError = () => {
    setErrorOpenModal(false);
  }
  const handleCreateNotification = async (ReferenceInfo2, ReferenceInfoNumber) => {
    const data = {
      idInfo: ReferenceInfo2,
      person: user.data.userName + ' Created ',
      reason: 'INV-' + String(ReferenceInfoNumber).padStart(6, '0') + ' For ' + customerName.customerName,
      dateNotification: dateComment
    }
    try {
      await axios.post(`${ENDPOINT_URL}/create-notification`, data)
    } catch (error) {
      console.log(error)
    }
  }
  const invoicePurchase = '';
  const [idInvoice, setIdInvoice] = useState('');
  const [saving, setSaving] = useState('')
  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving('true')
    let status = 'Sent'
    try {
      const res = await axios.post(`${ENDPOINT_URL}/create-invoice`, {
        customerName,
        invoiceNumber,
        invoiceDate: invoiceDate && dayjs.isDayjs(invoiceDate) ? invoiceDate.toDate() : (invoiceDate ? new Date(invoiceDate) : new Date()),
        invoiceName,
        invoiceDueDate: invoiceDueDate && dayjs.isDayjs(invoiceDueDate) ? invoiceDueDate.toDate() : (invoiceDueDate ? new Date(invoiceDueDate) : new Date()),
        invoiceSubject: estimateSubject,
        invoiceDefect: estimateDefect,
        status,
        Position: 'Second',
        invoicePurchase, noteInfo,
        ReferenceName: id,
        branchId: sourceBranchId || user?.data?.selectedBranch || 'HQ',
        includeLetter: Boolean(includeLetter),
        attachedLetter: attachedLetter || '',
        items, subTotal, total: 0, balanceDue: totalInvoice,
        totalW, Ref, note, shipping: Number(shipping || 0), adjustment, adjustmentNumber, totalInvoice, CheckTvA, tax, terms
      })
      if (res) {
        const ReferenceInfo2 = res.data.data._id
        await handleSubmitUpdateStatus(ReferenceInfo2)
        handleOpen();
        const ReferenceInfoNumber = res.data.data.invoiceNumber
        handleCreateNotification(ReferenceInfo2, ReferenceInfoNumber)
        setIdInvoice(res.data.data._id)
      }
    } catch (error) {
      if (error) {
        setSaving('')
        handleError();
      }
    }
  };
  const handleLogout = () => {
    localStorage.removeItem('user');
    dispatch(logOut());
    navigate('/')
  }
  const [sideBar, setSideBar] = React.useState(true);
  const toggleDrawer = () => {
    setSideBar(!sideBar);
  };
  const [openAutocomplete2, setOpenAutocomplete2] = useState(false);
  const handleOpenOpenAutocomplete2 = (e) => {
    e.preventDefault()
    setOpenAutocomplete2(true);
  };
  const handleCloseAutocomplete2 = () => {
    setOpenAutocomplete2(false);
  };
  const AutoPaper1 = useCallback(({ children, ...other }) => (

                                                                <Box {...other} sx={{ backgroundColor: 'white', left: '0', marginTop: '10px' }}>
                                                                  {children}
                                                                  <div>
                                                                    <button onClick={(e) => handleOpenOpenAutocomplete2(e)} disabled={user.data.role === 'User'} onMouseDown={(e) => e.preventDefault()} className='btnCustomer7' style={{ width: '100%' }}>
                                                                      ADD NEW Item
                                                                    </button>
                                                                  </div>
                                                                </Box>
                                                              ), [user?.data?.role]);
  const AutoPaper2 = useCallback(({ children, ...other }) => (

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
              Convert to Invoice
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
            <div >
              <form onSubmit={handleSubmit}>
                <Grid container style={{ alignItems: 'center', padding: '15px' }} spacing={2} component={Paper}>
                  <Grid item xs={12}>
                    <TextField
                      disabled
                      id='customerName'
                      name='customerName'
                      label='Customer Name'
                      value={customerName1}
                      sx={{ width: '100%', backgroundColor: 'white' }}
                    />
                  </Grid>
                  <Grid item xs={4}>
                    <div style={{ display: 'flex', gap: '10px' }}>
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
                    </div>
                  </Grid>
                  <Grid item xs={4}>
                    <LocalizationProvider dateAdapter={AdapterDayjs}>
                      <DemoContainer components={['DatePicker']}>
                        <DatePicker
                          required
                          name='invoiceDate'
                          label='Date'
                          value={invoiceDate}
                          sx={{ width: '100%', backgroundColor: 'white' }}
                          format='DD/MM/YYYY'
                        />
                      </DemoContainer>
                    </LocalizationProvider>
                  </Grid>
                  <Grid item xs={4}>
                    <LocalizationProvider dateAdapter={AdapterDayjs}>
                      <DemoContainer components={['DatePicker']}>
                        <DatePicker
                          name='invoiceDueDate'
                          label='Due Date'
                          value={dayjs(invoiceDueDate)}
                          onChange={(date) => setDueDate(date)}
                          renderInput={(params) => (
                            <TextField
                              {...params}
                              required
                            />
                          )}
                          sx={{ width: '100%', backgroundColor: 'white' }}
                          format='DD/MM/YYYY'
                        />
                      </DemoContainer>
                    </LocalizationProvider>
                  </Grid>
                  <Grid item xs={6}>
                    <TextField
                      id='estimateSubject'
                      name='estimateSubject'
                      label='Subject'
                      value={estimateSubject}
                      onChange={(e) => setEstimateSubject(e.target.value)}
                      sx={{ width: '100%', backgroundColor: 'white' }}
                    />
                  </Grid>
                  <Grid item xs={6}>
                    <TextField
                      id='invoiceDefect'
                      name='invoiceDefect'
                      value={estimateDefect}
                      onChange={(e) => setEstimateDefect(e.target.value)}
                      label='Defect'
                      sx={{ width: '100%', backgroundColor: 'white' }}
                    />
                  </Grid>
                  <Grid item xs={6}>
                    <TextField
                      id='noteInfo'
                      name='noteInfo'
                      multiline
                      rows={3}
                      value={noteInfo}
                      label='Note'
                      onChange={(e) => setNoteInfo(e.target.value)}
                      sx={{ width: '100%', backgroundColor: 'white' }}
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <div>
                      <div style={{ display: 'block', position: 'fixed', zIndex: 1, float: 'right', right: '-5px' }}>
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
                                                    <td colSpan={6}><TextField
                                                      required
                                                      name='newDescription' id='newDescription'
                                                      value={Item.newDescription}
                                                      onChange={(e) => handleChangeCEO(e, i)}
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
                                                              <div >
                                                                <Typography hidden={Boolean(!Item.itemName || String(typeof Item.itemName === 'string' ? Item.itemName : Item.itemName?.itemName).trim().toLowerCase() === 'empty' || String(Item.itemName?.itemName || '').trim() === '')} sx={{ fontSize: '23px' }}>{Item.itemName ? (typeof Item.itemName === 'string' ? Item.itemName.toUpperCase() : (Item.itemName?.itemName?.toUpperCase() || '')) : ''}</Typography>
                                                                <TextField
                                                                  name='itemDescription' id='itemDescription'
                                                                  value={Item.itemDescription}
                                                                  multiline
                                                                  rows={3}
                                                                  onChange={(e) => handleChangeCEO(e, i)}
                                                                  size="small"
                                                                  disabled={user.data.role !== 'CEO'}
                                                                  sx={{ width: '440px', backgroundColor: 'white', fontSize: 12 }}
                                                                />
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
                                                              PaperComponent={AutoPaper1}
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

                                                        onChange={(e) => handleChangeCEO(e, i)}
                                                        size="small"
                                                        sx={{ width: '100px', backgroundColor: 'white' }}
                                                      />
                                                    </td>
                                                    <td>
                                                      <TextField
                                                        name='itemQty' id='itemQty'
                                                        onChange={(e) => handleChangeCEO(e, i)}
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
                                                    <td colSpan={6}><TextField
                                                      required
                                                      name='newDescription' id='newDescription'
                                                      value={Item.newDescription}
                                                      onChange={(e) => handleChange(e, i)}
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
                                                              <div >
                                                                <Typography hidden={Boolean(!Item.itemName || String(typeof Item.itemName === 'string' ? Item.itemName : Item.itemName?.itemName).trim().toLowerCase() === 'empty' || String(Item.itemName?.itemName || '').trim() === '')} sx={{ fontSize: '23px' }}>{Item.itemName ? (typeof Item.itemName === 'string' ? Item.itemName.toUpperCase() : (Item.itemName?.itemName?.toUpperCase() || '')) : ''}</Typography>
                                                                <TextField
                                                                  name='itemDescription' id='itemDescription'
                                                                  value={Item.itemDescription}
                                                                  multiline
                                                                  rows={3}
                                                                  onChange={(e) => handleChange(e, i)}
                                                                  size="small"
                                                                  disabled
                                                                  sx={{ width: '440px', backgroundColor: 'white', fontSize: 12 }}
                                                                />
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
                                                              getOptionLabel={(option) => option.itemName + '/' + option.itemBrand}
                                                              renderOption={(props, option) => (<Box {...props}>{option.itemName + '/' + option.itemBrand}</Box>)}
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
                                                              PaperComponent={AutoPaper2}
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

                                                        onChange={(e) => handleChange(e, i)}
                                                        size="small"
                                                        sx={{ width: '100px', backgroundColor: 'white' }}
                                                      />
                                                    </td>
                                                    <td>
                                                      <TextField
                                                        name='itemQty' id='itemQty'
                                                        onChange={(e) => handleChange(e, i)}
                                                        size="small"

                                                        value={Item.itemQty}
                                                        sx={{ width: '100px', backgroundColor: 'white' }}
                                                      />
                                                    </td>
                                                    <td >
                                                      <TextField
                                                        name='itemRate' id='itemRate'
                                                        value={Item.itemRate}

                                                        disabled
                                                        onChange={(e) => handleChange(e, i)}
                                                        size="small"
                                                        sx={{ width: '100px', backgroundColor: 'white' }}
                                                      />
                                                    </td>
                                                    <td >
                                                      <TextField
                                                        name='itemDiscount' id='itemDiscount'
                                                        value={Item.itemDiscount}
                                                        onChange={(e) => handleChange(e, i)}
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
                      }

                    </div>
                  </Grid>
                  <Grid item xs={12}>
                    <div style={{ display: 'flex', gap: '20px', justifyContent: 'space-between' }}>
                      <TextField
                        id='note'
                        name='note'
                        multiline
                        rows={4}
                        value={note}
                        label='Invoice Note'
                        onChange={(e) => {
      const target = e.target;
      const start = target && typeof target.selectionStart === 'number' ? target.selectionStart : null;
      const end = target && typeof target.selectionEnd === 'number' ? target.selectionEnd : null;
      setNote(target.value.toUpperCase());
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
                                  name='shipping'
                                  value={shipping}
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
                                  name='adjustmentNumber'
                                  value={adjustmentNumber}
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
                                <OutlinedInput
                                  disabled
                                  type='number'
                                  id='tax'
                                  size="small"
                                  name='tax'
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
              <Typography>Do you want to stop Converting Quotation to Invoice ? </Typography>
              <p><span className="txt2" style={{ color: 'red' }}>Note :</span> <span className="txt2"> If you stop updating without saving, all your changes will be lost</span></p>
            </Grid>
            <br />
            <Grid item xs={6}>
              <button type='submit' onClick={() => navigate('/EstimateViewAdmin')} className='btnCustomer' style={{ width: '100%' }}>Yes</button>
            </Grid>
            <Grid item xs={6}>
              <button type='submit' onClick={handleCloseBack} className='btnCustomer' style={{ width: '100%' }}>No</button>
            </Grid>
          </Grid>
        </Box>
      </Modal>
      <Modal disableEnforceFocus disableRestoreFocus
        open={loadingOpenModal}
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
                <NavLink to={`/InvoiceViewAdminAll/${idInvoice}`} className='LinkName'>
                  <button className='btnCustomer'>Close</button>
                </NavLink>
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
              <p><span className='txt1' style={{ color: 'red' }}>Note:</span><span className="txt2">Select a Due Date</span></p>
              <button className='btnCustomer' onClick={handleCloseError}>
                Try Again
              </button>
            </div>
          )}
        </Box>
      </Modal>
      <Modal disableEnforceFocus disableRestoreFocus
        open={openAutocomplete2}
        onClose={handleCloseAutocomplete2}
        aria-labelledby="modal-modal-title"
        aria-describedby="modal-modal-description"
      >
        <Box sx={{ ...style2, width: 800 }}>
          <BlackTooltip title="Close" placement='left'>
            <IconButton onClick={handleCloseAutocomplete2} style={{ position: 'relative', float: 'right' }}>
              <Close style={{ color: '#202a5a' }} />
            </IconButton>
          </BlackTooltip>
          <br />
          <div style={{ height: '600px', padding: '20px', overflow: 'hidden', overflowY: 'scroll' }}>
            <ItemFormView2 onClose={handleCloseAutocomplete2} />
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
    </div>
  )
}

export default EstimateViewConvertToInvoice
