import React, { useCallback, useEffect,useState } from 'react';
import SidebarDash1 from '../../../component/SidebarDash1';
import '../../view.css';
import '../Chartview.css';
import SearchIcon from '@mui/icons-material/Search';
import NotificationsNoneIcon from '@mui/icons-material/NotificationsNone';
import AccountCircleIcon from '@mui/icons-material/AccountCircle';
import DeleteIcon from '@mui/icons-material/Delete';
import {MenuItem,Grid, IconButton,Paper,TextField, FormControl, InputLabel, Select, Typography,styled, Box, Autocomplete,Modal, Backdrop, TableContainer, OutlinedInput, InputAdornment,Divider  } from '@mui/material'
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
import { ENDPOINT_URL } from '../../../apiConfig';
import { Add, ArrowUpwardOutlined, DragIndicatorRounded, Edit, RemoveCircleOutline} from '@mui/icons-material';
import { v4 } from 'uuid';
import {  useNavigate, useParams } from 'react-router-dom';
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
import { CoverLetterEditor } from '../../../component/CoverLetterSection';
import { toast } from 'react-toastify';
import db from '../../../dexieDb';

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
function InvoiceFormClone() {
    const {id}= useParams()
    const navigate = useNavigate();
    const dispatch= useDispatch();
    const user = useSelector(selectCurrentUser);
  
    useEffect(()=> {
      const storesUserId = localStorage.getItem('user');
      const fetchUser = async () => {
        if (storesUserId) {
       if (navigator.onLine) {
         try {
           const res = await  axios.get(`${ENDPOINT_URL}/get-employeeuser/${storesUserId}`)
           const Name = res.data.data.employeeName;
           const Role = res.data.data.role;
           dispatch(setUser({userName: Name, role: Role}));
         } catch (error) {
           console.error('Error fetching data:', error);
         }
       } else {
        const resLocalInfo = await db.employeeUserSchema.get({_id:storesUserId})
        const Name = resLocalInfo.employeeName;
        const Role = resLocalInfo.role;
        dispatch(setUser({userName: Name, role: Role}));
       }
      }else {
        navigate('/');
      }
      }
      fetchUser()
    },[dispatch]);
  
    const handleLogout = () => {
      localStorage.removeItem('user');
      dispatch(logOut());
      navigate('/')
    }
  
    const apiUrl = `${ENDPOINT_URL}/create-invoice`;
   const [invoiceDate,setInvoiceDate] =useState(()=>{
      const date = new Date()
      return date
    });
    const [invoiceDueDate,setInvoiceDueDate] = useState(()=>{
      const date = new Date()
      return date
    });
    const [invoiceSubject,setInvoiceSubject] = useState("");
    const [invoiceDefect,setInvoiceDefect] = useState("");
    const [inputValue, setInputValue] = React.useState('');
    const [invoiceNumber,setInvoiceNumber] = useState(0);
    const [items, SetItems] = useState([
      ]);
      const [subTotal, setSubTotal] = useState(0);
      const [total, setTotal] = useState(0);
      const [shipping, setShipping]= useState(0);
      const [adjustment,setAdjustment]=useState('Adjustment')
      const [adjustmentNumber,setAdjustmentNumber]=useState(0)
      const [totalInvoice, setTotalInvoice]= useState(0);
      const [balanceDue, setBalanceDue] = useState(0);
      const [totalW,setTotalW] =useState("");
      const [ItemInformation,setItemInformation]= useState([]);
      const [note, setNote] = useState("Thanks For your Business.");
       const [noteInfo, setNoteInfo] = useState("");
      const [actionTaken, setActionTaken] = useState("");
      const [terms, setTerms] = useState("ESTIMATES ARE FOR LABOR AND ADDITIONAL MATERIAL ONLY, MATERIALS SOLD ARE NEITHER TAKEN BACK OR EXCHANGED WE WILL NOT BE RESPONSIBLE FOR LOSS OR DAMAGE CAUSED BY FIRE, THEFT, TESTING, DEFECTED PARE PARTS, OR ANY OTHER CAUSE BEYOND OUR CONTROL. ");
      const dateComment = new Date()
      const invoiceName =  `INV-${String(invoiceNumber).padStart(6, '0')}`
  
      useEffect(()=>{
        const fetchlastNumber = async () => {
         if (navigator.onLine) {
           try {
             const res = await axios.get(`${ENDPOINT_URL}/get-last-saved-invoice`)
             setInvoiceNumber((parseInt(res.data?.data?.invoiceNumber || res.data?.invoiceNumber || 0)) + 1)
           } catch (error) {
             console.error('Error fetching data:', error);
           }
         }else{
          const offLineCustomer1 = await db.invoiceSchema.toArray();
          const latest = offLineCustomer1.reduce((max, row)=> row.invoiceNumber > max.invoiceNumber? row : max,offLineCustomer1[0] )
          setInvoiceNumber(parseInt(latest.invoiceNumber) + 1)
         }
        }
        fetchlastNumber()
                    },[])
                    useEffect (() => {
                        const fetchData = async () => {
                         if (navigator.onLine) {
                           try {
                             const res = await axios.get(`${ENDPOINT_URL}/get-invoice/${id}`)
                             setCustomerName(res.data.data.customerName);
                             setInvoiceSubject(res.data.data.invoiceSubject);
                             setInvoiceDefect(res.data.data.invoiceDefect);
                             SetItems(res.data.data.items.map((row)=>({...row, itemOut:0})));
                             setSubTotal(res.data.data.subTotal); 
                             setNote(res.data.data.note);
                             setShipping(res.data.data.shipping);
                             setAdjustment(res.data.data.adjustment);
                             setAdjustmentNumber(Number(res.data?.data?.adjustmentNumber || res.data?.adjustmentNumber || 0));
                             setTerms(res.data.data.terms);
                             setNoteInfo(res.data.data.noteInfo);
                             setActionTaken(res.data.data.actionTaken);
                             setIncludeLetter(Boolean(res.data.data.includeLetter));
                             setAttachedLetter(res.data.data.attachedLetter || '');
                           } catch (error) {
                             console.error('Error fetching data:', error);
                           }
                         } else {
                          const resLocal = await db.invoiceSchema.get({_id:id})
                          setCustomerName(resLocal.customerName);
                          setInvoiceNumber(resLocal.invoiceNumber);
                          setInvoiceDefect(resLocal.invoiceDefect);
                          SetItems(resLocal.map((row)=>({...row, itemOut:0})));
                          setSubTotal(resLocal.subTotal);
                          setNote(resLocal.note);
                          setShipping(resLocal.shipping);
                          setAdjustment(resLocal.adjustment);
                          setAdjustmentNumber(resLocal.adjustmentNumber);
                          setTerms(resLocal.terms);
                          setNoteInfo(resLocal.noteInfo);
                          setActionTaken(resLocal.actionTaken);
                         }
                        }
                        fetchData()
                        },[])
                        useEffect(()=>{
                          const fetchlastNumber = async () => {
                           if (navigator.onLine) {
                             try {
                               const res = await axios.get(`${ENDPOINT_URL}/get-last-saved-invoice`)
                               setInvoiceNumber((parseInt(res.data?.data?.invoiceNumber || res.data?.invoiceNumber || 0)) + 1)
                             } catch (error) {
                               console.error('Error fetching data:', error);
                             }
                           }else{
                            const offLineCustomer1 = await db.invoiceSchema.toArray();
                            const latest = offLineCustomer1.reduce((max, row)=> row.invoiceNumber > max.invoiceNumber? row : max,offLineCustomer1[0] )
                            setInvoiceNumber(parseInt(latest.invoiceNumber) + 1)
                           }
                          }
                          fetchlastNumber()
                                      },[])
                        useEffect(()=>{
                          const fetchItem = async()=> {
                          if (navigator.onLine) {
                              try {
                                const res = await  axios.get(`${ENDPOINT_URL}/item`)
                                setItemInformation(res.data.data.reverse()) 
                              } catch (error) {
                                console.error('Error fetching data:', error);
                              }
                          }else{
                            const offLineCustomer1 = await db.itemSchema.toArray();
                            setItemInformation(offLineCustomer1.reverse()) 
                          }
                          }
                          fetchItem()
                        },[])
      const handleChangeItem = (idRow, newValue) => {
        const selectedOptions = ItemInformation.find((option)=> option === newValue)
        SetItems(items=> items.map((row)=> row.idRow === idRow ? {...row, 
          itemName:{
            _id:selectedOptions?._id,
            itemName:selectedOptions?.itemName,
          },
          itemCost: selectedOptions?.itemCostPrice,
          itemDescription:selectedOptions?.itemDescription,
          itemRate:selectedOptions?.itemSellingPrice,
          stock:selectedOptions?.itemQuantity,
         }: row))
      }
  const handleChange = (e,i) => {
    const {name, value} = e.target;
    const list = [...items];
    list[i][name] = value;
    if ( list[i]['itemDiscount'] > 5) {
      list[i]['itemDiscount'] = 5
    }
    list[i]['totalAmount'] = Math.round((  list[i]['itemQty']*list[i]['itemRate'])*100)/100;
    list[i]['totalCost'] = Math.round((list[i]['itemQty']*list[i]['itemCost'])*100)/100;
    list[i]['discount'] = list[i]['totalAmount']*list[i]['itemDiscount'];
    list[i]['percentage'] = list[i]['discount']/100;
    list[i]['itemAmount'] = Math.round((list[i]['totalAmount']-list[i]['percentage'])*100)/100;
    list[i]['totalGenerale'] = Math.round((list[i]['itemCost']*list[i]['itemBuy'])*100)/100;
    SetItems(list);
  }
  const handleChangeCEO = (e,i) => {
    const {name, value} = e.target;
    const list = [...items];
    list[i][name] = value;
    list[i]['totalAmount'] = Math.round((  list[i]['itemQty']*list[i]['itemRate'])*100)/100;
    list[i]['totalCost'] = Math.round((list[i]['itemQty']*list[i]['itemCost'])*100)/100;
    list[i]['discount'] = list[i]['totalAmount']*list[i]['itemDiscount'];
    list[i]['percentage'] = list[i]['discount']/100;
    list[i]['itemAmount'] = Math.round((list[i]['totalAmount']-list[i]['percentage'])*100)/100;
    list[i]['totalGenerale'] = Math.round((list[i]['itemCost']*list[i]['itemBuy'])*100)/100;
    SetItems(list);
  }
   //addItem
   const addItem = () => {
    SetItems([...items, {
          typeItem:'',
          idRow:v4(),
          itemName:{
            _id:"",
            itemName:""
          },
          itemDescription: "",
          itemDiscount:0,
          itemQty:0,
          itemRate:0,
          itemAmount:0,
          itemCost:0,
          totalAmount:0,
          discount:0,
          percentage:0,
          itemBuy:0,
          itemWeight: "",
          totalGenerale:0,
          totalCost:0,
          stock: 0,
          itemOut:0,
          newItemOut:0,
        }]);
  }
  const addItemWhite = () => {
    SetItems([...items, {
      newDescription: "",
      idRow:v4(),
      itemName:{
        _id:"",
        itemName:""
      },
      itemDescription: "",
      itemDiscount:0,
      itemQty:0,
      itemRate:0,
      itemAmount:0,
      itemCost:0,
      totalAmount:0,
      discount:0,
      percentage:0,
      itemBuy:0,
      itemWeight: "",
      totalGenerale:0,
      totalCost:0,
      stock: 0,
      itemOut:0,
      newItemOut:0,
      }]);
  }
  const addItemRow = (i) => {
    const newItem = {
      idRow:v4(),
      itemName:{
        _id:"",
        itemName:""
      },
      itemDescription: "",
      itemDiscount:0,
      itemQty:0,
      itemRate:0,
      itemCost:0,
      itemAmount:0,
      totalAmount:0,
      discount:0,
      percentage:0,
      itemBuy:0,
      itemWeight: "",
      totalGenerale:0,
      totalCost:0,
      stock: 0,
      itemOut:0,
      newItemOut:0,
    }
    const update =[...items];
    update.splice(i + 1, 0, newItem);
    SetItems(update)
  }
  const addItemWhiteRow = (i) => {
    const newItem = {
      newDescription: "",
      idRow:v4(),
      itemName:{
        _id:"",
        itemName:""
      },
      itemDescription: "",
      itemDiscount:0,
      itemQty:0,
      itemRate:0,
      itemAmount:0,
      itemCost:0,
      totalAmount:0,
      discount:0,
      percentage:0,
      itemBuy:0,
      itemWeight: "",
      totalGenerale:0,
      totalCost:0,
      stock: 0,
      itemOut:0,
      newItemOut:0,
    }
    const update =[...items];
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
  const deleteItem = idRow =>{
    SetItems (items => items.filter((Item)=> Item.idRow !==idRow));
  };
  const filterItemInformation = ItemInformation.filter(option=> !items.find((row)=> option._id === row.itemName?._id && option.typeItem === "Goods"))
  {/** Item InFO */}
  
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
  const [idItem,setIdItem] = useState(null)
  
  const handleOpenItemUpdate = async(id) => {
    setOpenItemUpdate(true);
    setIdItem(id);
  };
  const handleCloseItemUpdate = async() => {
    setOpenItemUpdate(false);
    if (idItem) {
      try {
        const res = await axios.get(`${ENDPOINT_URL}/get-item/${idItem}`)
        SetItems(items=> items.map((row)=> row.itemName?._id === res.data.data._id ? {...row, 
          itemName:{
            _id:res.data.data._id,
            itemName:res.data.data.itemName
          },
           itemDescription:res.data.data.itemDescription,
            itemCost: res.data.data.itemCostPrice,
            itemRate: res.data.data.itemSellingPrice,
            stock: res.data.data.itemQuantity,
          totalAmount: row.itemQty * res.data.data.itemSellingPrice,
          discount: (row.itemQty * res.data.data.itemSellingPrice) * row.itemDiscount,
          percentage: ((row.itemQty * res.data.data.itemSellingPrice) * row.itemDiscount)/100,
          itemAmount: (row.itemQty * res.data.data.itemSellingPrice) - (((row.itemQty * res.data.data.itemSellingPrice) * row.itemDiscount)/100),
          totalCost: row.itemQty*res.data.data.itemCostPrice,
          totalGenerale: res.data.data.itemCostPrice*row.itemBuy
          }: row)) 
      } catch (error) {
        
      }}
  };
  {/** Item InFO End */}
  const [customer,setCustomer] = useState([]);
  useEffect(()=> {
    const fetchCustomer = async () => {
      if (navigator.onLine) {
        try {
          const res = await   axios.get(`${ENDPOINT_URL}/customer`)
          setCustomer(res.data.data.reverse());
        } catch (error) {
          console.error('Error fetching data:', error);
        }
      }else{
        const offLineCustomer1 = await db.customerSchema.toArray();
        setCustomer(offLineCustomer1.reverse());
      }
    }
    fetchCustomer()
  },[])
  
  const [customerName,setCustomerName]= useState({});
  const [openAutocomplete1, setOpenAutocomplete1] = useState(false);
  
  const handleOpenOpenAutocomplete1 = (e) => {
    e.stopPropagation()
   setOpenAutocomplete1(true);
  };
  const handleCloseOpenAutocomplete1 = () => {
    setOpenAutocomplete1(false);
  };
  const handleCreateCustomer = (newCustomer)=> {
    setCustomer([newCustomer,...customer])
  }
  const handleChangeCustomer = ( newValue) => {
    const selectedOptions = customer.find((option)=> option === newValue)
    setCustomerName({
      _id: selectedOptions?._id,
      customerName: selectedOptions?.Customer,
      billingAddress: selectedOptions?.billingAddress,
      billingCity: selectedOptions?.billingCity
    });
  }
  const handleClearCustomer = () => {
    setCustomerName({
        _id: '',
        customerName: '',
        billingAddress: '',
        billingCity: ''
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
  const handleCreateItem = (newItem)=> {
    setItemInformation([newItem,...ItemInformation])
  }
  useEffect(() => {
    const result1 = items.reduce((sum, row) => sum + (parseFloat(row.itemAmount) || 0), 0);
    setSubTotal(result1.toFixed(2));
    const newTotal = Math.round((result1 + Number(shipping || 0) + Number(adjustmentNumber || 0)) * 100) / 100;
    setTotalInvoice(newTotal);
    const newBalance = Math.max(0, Math.round((newTotal - Number(total || 0)) * 100) / 100);
    setBalanceDue(newBalance);
  }, [items, shipping, adjustmentNumber, total]);
  useEffect(()=> {
    if (totalInvoice) {
      const wholePart = Math.floor(totalInvoice)
      const fractionalPart = (totalInvoice % 1).toFixed(2).split('.')[1];
      const wholeWords = numberToWords.toWords(wholePart)
      const fractionalWords = numberToWords.toWords(fractionalPart)
      setTotalW(`${wholeWords} and ${fractionalWords} cents`)
    }
  },[totalInvoice])
  const [open1, setOpen1] = useState(false);
  
  const handleOpenBack = (e) => {
    e.preventDefault()
    setOpen1(true);
  };
  const handleCloseBack = () => {
    setOpen1(false);
  };
  const [loading,setLoading]= useState(false);
  const [loadingOpenModal,setLoadingOpenModal] = useState(false);
  const [loadingOpenModalUpdate,setLoadingOpenModalUpdate] = useState(false);
  const [ErrorOpenModal,setErrorOpenModal] = useState(false);
  
  const handleOpen = () => {
    setLoadingOpenModal(true);
    setOpen1(false);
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
    setOpen1(false);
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
    const [referenceInfo,setReferenceInfo] = useState(0)
    const invoicePurchase = ''
    const handleCreateNotification = async (ReferenceInfo,ReferenceInfoNumber) => {
      const data = {
        idInfo: ReferenceInfo,
        person:(user?.data?.userName || '') + ' Created ',
        reason:  `INV-${String(ReferenceInfoNumber).padStart(6, '0')} For ${customerName.customerName}`,
        dateNotification:dateComment
      }
      try {
        await axios.post(`${ENDPOINT_URL}/create-notification`,data)
      } catch (error) {
        console.log(error)
      }
    }
    let status = ''
    if (total > 0 && total < totalInvoice) {
      status='Partially-Paid'
    }else if (parseFloat(total) === parseFloat(totalInvoice) && parseFloat(total) !== 0  ) {
      status = 'Paid'
    }else{
    status = 'Draft'
  }
  const [includeLetter, setIncludeLetter] = useState(false);
  const [attachedLetter, setAttachedLetter] = useState('');
  const [saving,setSaving] = useState('')
    const handleSubmit =async (e)=>{
      e.preventDefault();
      const custName = customerName?.customerName || (typeof customerName === 'string' ? customerName : '');
      if (!custName || custName.trim() === '' || custName === 'undefined' || custName === 'null') {
        toast.error('Please select a valid Customer Name before saving.');
        setSaving('');
        return;
      }
    setSaving('true');
      const itemsWithoutData = items.map(({ data, contentType, ...rest }) => rest);
      const data = {customerName,invoiceNumber,invoiceDate,invoiceDueDate,invoiceSubject,invoicePurchase,invoiceDefect,
        status,items: itemsWithoutData, subTotal, noteInfo, actionTaken, total, balanceDue, totalW,
        invoiceName,note,shipping,adjustment,adjustmentNumber,totalInvoice,terms,includeLetter: Boolean(includeLetter),attachedLetter: attachedLetter || '',synced: false
      }
    if (navigator.onLine) {
      try{
          const res = await axios.post(apiUrl,data);
          if (res) {
            setReferenceInfo(res.data.data.invoiceNumber)
            // Open Loading View
            const ReferenceInfo = res.data.data._id
              const ReferenceInfoNumber = res.data.data.invoiceNumber
              handleCreateNotification(ReferenceInfo,ReferenceInfoNumber)
            handleOpen();
          }
        }catch(error){
          if (error) {
            handleError();
          }
        }
    } else {
      await db.invoiceSchema.put(data)
  handleOpen();
    }
    }
    const [sideBar, setSideBar] = React.useState(true);
    const toggleDrawer = () => {
     setSideBar(!sideBar);
    };
  const AutoPaper1 = useCallback(({children, ...other})=>(
                             
                         <Box {...other} sx={{backgroundColor:'white', left:'0',marginTop:'10px'}}>
                             {children}
                             <div>
                                 <button onClick={(e)=>handleOpenOpenAutocomplete1(e)} disabled={user?.data?.role || '' === 'User'} onMouseDown={(e)=>e.preventDefault()} className='btnCustomer7' style={{width:'100%'}}>
                               ADD NEW CUSTOMER
                             </button>
                             </div>
                           </Box>
                          ), [user?.data?.role]);
  const AutoPaper2 = useCallback(({children, ...other})=>(
                            
                            <Box {...other} sx={{backgroundColor:'white', left:'0',marginTop:'10px'}}>
                                {children}
                                <div>
                                <button onClick={(e)=>handleOpenOpenAutocomplete2(e)} disabled={user?.data?.role || '' === 'User'} onMouseDown={(e)=>e.preventDefault()} className='btnCustomer7' style={{width:'100%'}}>
                                  ADD NEW Item
                                </button>
                                </div>
                              </Box>
                             ), [user?.data?.role]);
  const AutoPaper3 = useCallback(({children, ...other})=>(
                            
                            <Box {...other} sx={{backgroundColor:'white', left:'0',marginTop:'10px'}}>
                                {children}
                                <div>
                                <button onClick={(e)=>handleOpenOpenAutocomplete2(e)} disabled={user?.data?.role || '' === 'User'} onMouseDown={(e)=>e.preventDefault()} className='btnCustomer7' style={{width:'100%'}}>
                                  ADD NEW Item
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
                  marginRight: { xs: '4px', sm: '24px' },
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
            <ArrowBack style={{color:'white'}} />
            </IconButton>
              <NotificationVIewInfo/>
              <MessageAdminView name={user?.data?.userName || ''} role={user?.data?.role || ''}/>
              <Typography sx={{marginLeft:'10px',marginRight:'10px'}}>{user?.data?.userName || ''}</Typography>
              <IconButton color="inherit" size="small" sx={{ p: { xs: "3px", sm: "8px" } }} onClick={handleLogout}>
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
            <SidebarDash1/>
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
    <div >
            <form onSubmit={handleSubmit}>
           <Grid container style={{alignItems:'center',padding:'15px'}} spacing={2} component={Paper}> 
           <Grid item xs={12}>
                    {
                        customerName.customerName !== '' ?
                        (
                            <div style={{display:'flex', alignItems:'center', justifyContent:'space-between'}}>
                                <TextField
                                disabled
                                name='CUstomer Name'
                                value={customerName.customerName !== undefined? customerName.customerName:''}
                                sx={{width:'100%'}}
                                />
                              <BlackTooltip title="Clear" placement='top'>
   <IconButton onClick={handleClearCustomer} style={{ position:'relative', float:'right'}}> 
                 <RemoveCircleOutline style={{color:'#202a5a'}}/>
   </IconButton>
   </BlackTooltip>
                            </div>
                        ) 
                        :(
                          <Autocomplete
                         options={customer}
                         getOptionLabel={(option)=> option.Customer}
                         onChange={(e, newValue) => {
                           handleChangeCustomer(newValue);
                       }}
                       PaperComponent={AutoPaper1}
                       renderInput={(params) => <TextField {...params} label="Customer Name" required />}
                     />   
                        )
                    }   
                   
                 </Grid>
                <Grid item xs={4}> 
                 <FormControl sx={{ width: '100%', backgroundColor:'white' }}>
                  <InputLabel htmlFor="invoiceNumber">Invoice Number</InputLabel>
                  <OutlinedInput
                  type='number'
                  id='invoiceNumber'
                  name='invoiceNumber' 
                  label='Invoice Number'
                  value={invoiceNumber}
                  onChange={(e)=>setInvoiceNumber(e.target.value)}
                  startAdornment={<InputAdornment position="start">INV-</InputAdornment>}
                  />
                 </FormControl>
                 </Grid>
                 <Grid item xs={4}> 
                 <LocalizationProvider dateAdapter={AdapterDayjs}>
                    <DemoContainer components={['DatePicker']}>
                      <DatePicker
                       required
                      name='invoiceDate' 
                      label='Date'
                      value={dayjs(invoiceDate)}
                      onChange={(date)=> setInvoiceDate(date)}
                      sx={{ width: '100%', backgroundColor:'white' }}   
                      format='DD/MM/YYYY'    
                 />
                    </DemoContainer>
                    </LocalizationProvider>
                 </Grid>
                 <Grid item xs={4}> 
               <LocalizationProvider dateAdapter={AdapterDayjs}>
                    <DemoContainer components={['DatePicker']}>
                      <DatePicker
                       required
                      name='invoiceDueDate' 
                      label='Due Date'
                      value={dayjs(invoiceDueDate)}
                      onChange={(date)=> setInvoiceDueDate(date)}
                      sx={{ width: '100%', backgroundColor:'white' }}  
                      format='DD/MM/YYYY'     
                 />
                    </DemoContainer>
                    </LocalizationProvider>
                 </Grid>
                 <Grid item xs={6}> 
                 <TextField 
                    id='invoiceSubject'
                    name='invoiceSubject' 
                    label='Subject'
                    value={invoiceSubject}
                    onChange={(e)=>setInvoiceSubject(e.target.value)}
                    sx={{ width: '100%', backgroundColor:'white' }}       
                />
                 </Grid>
                 <Grid item xs={6}> 
                 <TextField 
                    id='invoiceDefect'
                    name='invoiceDefect' 
                    label='Defect'
                    value={invoiceDefect}
                    onChange={(e)=>setInvoiceDefect(e.target.value)}
                    sx={{ width: '100%', backgroundColor:'white' }}       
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
                    onChange={(e)=>setNoteInfo(e.target.value)}
                    sx={{ width: '100%', backgroundColor:'white' }}       
                />
      </Grid>
                 <Grid item xs={12}>
                    <div style={{display:'block',position:'fixed',zIndex:1,float:'right',right:'-5px'}}>
                      <section>
                     <BlackTooltip title="Add" placement="top">
              <IconButton onClick={addItem}>
              <Add className='btn1' style={{fontSize:'40px'}}/>  
              </IconButton>
            </BlackTooltip>    
                      </section>
             <section>
                <BlackTooltip title="Add" placement="bottom">
              <IconButton onClick={addItemWhite}>
              <Add className='btn1' style={{backgroundColor:'gray',fontSize:'40px'}}/>  
              </IconButton>
            </BlackTooltip>
             </section>
             
            </div>
            {
              user?.data?.role || '' === 'CEO'?
           (   <div>
                        <DragDropContext onDragEnd={handleDragEnd}>  
                          <table className='tableInfo10' style={{marginLeft:'-20px'}}>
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
                                           <td {...provided.dragHandleProps} ><DragIndicatorRounded/></td>
                                          <td colSpan={6}><TextField 
                required
                  name='newDescription' id='newDescription' 
                  value={Item.newDescription}
                  onChange={(e) => handleChangeCEO(e,i)}
                  size="small"
                  sx={{ width: '100%', backgroundColor:'white', fontSize:12}}       
        /></td>
           <td >
       <LightTooltip title="Delete" sx={{}}>
               <IconButton onClick={()=> deleteItem(Item.idRow)} >
               <DeleteIcon  style={{cursor:'pointer',color:'red'}}/> 
               </IconButton>
             </LightTooltip>
         </td>
                                          </>
                                        ):(
                                         <>
                                             <td {...provided.dragHandleProps} ><DragIndicatorRounded/></td>
                                   <td style={{height:'100px'}}>
          {
            (Boolean(Item.itemName?._id || (typeof Item.itemName === 'string' && Item.itemName.trim() !== '') || (Item.itemName?.itemName && String(Item.itemName.itemName).trim() !== '') || (Item.itemDescription && String(Item.itemDescription).trim() !== ''))) ? (
              (  
                <div style={{display:'flex', justifyContent:'space-between',alignItems:'center'}}>
                <div >
                <Typography hidden = { Item.itemName?String(typeof Item.itemName === 'string' ? Item.itemName : Item.itemName?.itemName).trim().toLowerCase() === 'empty':''} sx={{fontSize:'23px'}}>{Item.itemName?.itemName && String(Item.itemName.itemName).trim().toLowerCase() !== 'empty' ? Item.itemName.itemName.toUpperCase() : (typeof Item.itemName === 'string' && Item.itemName.trim().toLowerCase() !== 'empty' ? Item.itemName.toUpperCase() : '')}</Typography>
                <TextField 
                  name='itemDescription' id='itemDescription' 
                  value={Item.itemDescription}
                  multiline
                  rows={3}
                  onChange={(e) => handleChangeCEO(e,i)}
                  size="small"
                  sx={{ width: '440px', backgroundColor:'white', fontSize:12}}       
        />
                </div>
                <div>
                <BlackTooltip title="Clear" placement='top'>
          <IconButton onClick={()=>handleShowAutocomplete(Item.idRow)} style={{ position:'relative', float:'right'}}> 
                        <RemoveCircleOutline style={{color:'#202a5a'}}/>
          </IconButton>
          </BlackTooltip>
          {
            Item.itemName._id && (
              <BlackTooltip title="Edit" placement='bottom'>
          <IconButton onClick={()=>handleOpenItemUpdate(Item.itemName._id)} style={{ position:'relative', float:'right'}}> 
                        <Edit style={{color:'#202a5a'}}/>
          </IconButton>
          </BlackTooltip>
            )
          }
                </div>
        </div>)
            ):(
              <div style={{display:'flex', alignItems:'center'}}>
     <Autocomplete
        disableClearable
                           options={filterItemInformation}
                           getOptionLabel={(option) => option.itemName+'/'+option.itemBrand}
                           renderOption={(props,option)=> (<Box {...props} sx={{backgroundColor:'#f2f2f2'}}>{option.itemName+'/'+option.itemBrand}</Box>)}
                           renderInput={(params) =>
                           <TextField      multiline
                           rows={4} {...params} required 
                           />}
                           inputValue={inputValue}
                           onInputChange={(event, newInputValue) => {
                             setInputValue(newInputValue);
                           }}
                           filterOptions={(options,{inputValue})=>{
                            return options.filter(
                              (option)=>
                              option.itemName.toLowerCase().includes(inputValue.toLowerCase()) ||
                              option.itemBrand.toLowerCase().includes(inputValue.toLowerCase()) ||
                              option.itemDescription.toLowerCase().includes(inputValue.toLowerCase()) 
                            )
                           }}
                           onChange={(e,newValue)=>handleChangeItem(Item.idRow, newValue)}
                           size="small"
                           PaperComponent={AutoPaper2}
                           sx={{ width: '470px', backgroundColor:'white' }} 
                         />
                            <BlackTooltip title="Clear" placement='top'>
          <IconButton onClick={()=>handleShowAutocompleteDescription(Item.idRow)} style={{ position:'relative', float:'right'}}> 
            <RemoveCircleOutline style={{color:'#202a5a'}}/>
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
                         
                         onChange={(e) => handleChangeCEO(e,i)}
                         size="small"
                         sx={{ width: '100px', backgroundColor:'white' }}       
                     />
             </td>
            <td>
             <TextField 
                         name='itemQty' id='itemQty' 
                         onChange={(e) => handleChangeCEO(e,i)}
                         size="small"
                         
                         value={Item.itemQty}
                         sx={{ width: '100px', backgroundColor:'white' }}       
                     />
             </td>
            <td >
             <TextField 
                         name='itemRate' id='itemRate'
                         value={Item.itemRate}
                         
                         onChange={(e) => handleChangeCEO(e,i)}
                         size="small"
                         sx={{ width: '100px', backgroundColor:'white' }}       
                        /> 
             </td>
             <td >
               <TextField 
                     name='itemDiscount' id='itemDiscount'
                         value={Item.itemDiscount}
                         onChange={(e) => handleChangeCEO(e,i)}
                         size="small"
                         
                         placeholder='1 to 5 %'
                         sx={{ width: '100px', backgroundColor:'white' }}       
                     />
               </td>
        <td id='amountTotalInvoice'>{Number(Item.itemAmount || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g,',')}</td>
       <td >
       <LightTooltip title="Delete" sx={{}}>
               <IconButton onClick={()=> deleteItem(Item.idRow)} >
               <DeleteIcon  style={{cursor:'pointer',color:'red'}}/> 
               </IconButton>
             </LightTooltip>
             <span style={{display:'flex'}}>
<BlackTooltip title="New-Row" placement="bottom">
<IconButton onClick={()=>addItemRow(i)}>
<Add  style={{color:'#202a5a'}}/>  
</IconButton>
</BlackTooltip>   
<BlackTooltip title="Blank-Row" placement="bottom">
<IconButton onClick={()=>addItemWhiteRow(i)}>
<Add  style={{color:'gray'}}/>  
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
              </table>
          </DragDropContext>
               </div>)
              :
              (<div>
                        <DragDropContext onDragEnd={handleDragEnd}>  
                          <table className='tableInfo10' style={{marginLeft:'-20px'}}>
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
                                           <td {...provided.dragHandleProps} ><DragIndicatorRounded/></td>
                                          <td colSpan={6}><TextField 
                required
                  name='newDescription' id='newDescription' 
                  value={Item.newDescription}
                  onChange={(e) => handleChange(e,i)}
                  size="small"
                  disabled={user?.data?.role || '' === 'User'}
                  sx={{ width: '100%', backgroundColor:'white', fontSize:12}}       
        /></td>
           <td >
       <LightTooltip title="Delete" sx={{}}>
               <IconButton onClick={()=> deleteItem(Item.idRow)} >
               <DeleteIcon  style={{cursor:'pointer',color:'red'}}/> 
               </IconButton>
             </LightTooltip>
         </td>
                                          </>
                                        ):(
                                         <>
                                             <td {...provided.dragHandleProps} ><DragIndicatorRounded/></td>
                                   <td style={{height:'100px'}}>
          {
            (Boolean(Item.itemName?._id || (typeof Item.itemName === 'string' && Item.itemName.trim() !== '') || (Item.itemName?.itemName && String(Item.itemName.itemName).trim() !== '') || (Item.itemDescription && String(Item.itemDescription).trim() !== ''))) ? (
              (  
                <div style={{display:'flex', justifyContent:'space-between',alignItems:'center'}}>
                <div >
                <Typography hidden = { Item.itemName?String(typeof Item.itemName === 'string' ? Item.itemName : Item.itemName?.itemName).trim().toLowerCase() === 'empty':''} sx={{fontSize:'23px'}}>{Item.itemName?.itemName && String(Item.itemName.itemName).trim().toLowerCase() !== 'empty' ? Item.itemName.itemName.toUpperCase() : (typeof Item.itemName === 'string' && Item.itemName.trim().toLowerCase() !== 'empty' ? Item.itemName.toUpperCase() : '')}</Typography>
                <TextField 
                  name='itemDescription' id='itemDescription' 
                  value={Item.itemDescription}
                  multiline
                  rows={3}
                  onChange={(e) => handleChange(e,i)}
                  size="small"
                  disabled
                  sx={{ width: '440px', backgroundColor:'white', fontSize:12}}       
        />
                </div>
                <div>
                <BlackTooltip title="Clear" placement='top'>
          <IconButton onClick={()=>handleShowAutocomplete(Item.idRow)} style={{ position:'relative', float:'right'}}> 
                        <RemoveCircleOutline style={{color:'#202a5a'}}/>
          </IconButton>
          </BlackTooltip>
          {
            Item.itemName._id && (
              <BlackTooltip title="Edit" placement='bottom'>
          <IconButton onClick={()=>handleOpenItemUpdate(Item.itemName._id)} style={{ position:'relative', float:'right'}}> 
                        <Edit style={{color:'#202a5a'}}/>
          </IconButton>
          </BlackTooltip>
            )
          }
            
                </div>
        </div>)
            ):(
              <div style={{display:'flex', alignItems:'center'}}>
     <Autocomplete
        disableClearable
                           options={filterItemInformation}
                           getOptionLabel={(option) => option.itemName+'/'+option.itemBrand}
                           renderOption={(props,option)=> (<Box {...props}>{option.itemName+'/'+option.itemBrand}</Box>)}
                           renderInput={(params) =>
                           <TextField      multiline
                           rows={4} {...params} required 
                           />}
                           inputValue={inputValue}
                           onInputChange={(event, newInputValue) => {
                             setInputValue(newInputValue);
                           }}
                           filterOptions={(options,{inputValue})=>{
                            return options.filter(
                              (option)=>
                              option.itemName.toLowerCase().includes(inputValue.toLowerCase()) ||
                              option.itemBrand.toLowerCase().includes(inputValue.toLowerCase()) ||
                              option.itemDescription.toLowerCase().includes(inputValue.toLowerCase()) 
                            )
                           }}
                           onChange={(e,newValue)=>handleChangeItem(Item.idRow, newValue)}
                           size="small"
                           PaperComponent={AutoPaper3}
                           sx={{ width: '470px', backgroundColor:'white' }} 
                         />
                            <BlackTooltip title="Clear" placement='top'>
          <IconButton onClick={()=>handleShowAutocompleteDescription(Item.idRow)} style={{ position:'relative', float:'right'}}> 
            <RemoveCircleOutline style={{color:'#202a5a'}}/>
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
                         
                         onChange={(e) => handleChange(e,i)}
                         size="small"
                         sx={{ width: '100px', backgroundColor:'white' }}       
                     />
             </td>
            <td>
             <TextField 
                         name='itemQty' id='itemQty' 
                         onChange={(e) => handleChange(e,i)}
                         size="small"
                         
                         value={Item.itemQty}
                         sx={{ width: '100px', backgroundColor:'white' }}       
                     />
             </td>
            <td >
             <TextField 
                         name='itemRate' id='itemRate'
                         value={Item.itemRate}
                         
                         disabled
                         onChange={(e) => handleChange(e,i)}
                         size="small"
                         sx={{ width: '100px', backgroundColor:'white' }}       
                        /> 
             </td>
             <td >
               <TextField 
                     name='itemDiscount' id='itemDiscount'
                         value={Item.itemDiscount}
                         onChange={(e) => handleChange(e,i)}
                         size="small"
                         
                         placeholder='1 to 5 %'
                         sx={{ width: '100px', backgroundColor:'white' }}       
                     />
               </td>
        <td id='amountTotalInvoice'>{Number(Item.itemAmount || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g,',')}</td>
       <td >
       <LightTooltip title="Delete" sx={{}}>
               <IconButton onClick={()=> deleteItem(Item.idRow)} >
               <DeleteIcon  style={{cursor:'pointer',color:'red'}}/> 
               </IconButton>
             </LightTooltip>
             <span style={{display:'flex'}}>
<BlackTooltip title="New-Row" placement="bottom">
<IconButton onClick={()=>addItemRow(i)}>
<Add  style={{color:'#202a5a'}}/>  
</IconButton>
</BlackTooltip>   
<BlackTooltip title="Blank-Row" placement="bottom">
<IconButton onClick={()=>addItemWhiteRow(i)}>
<Add  style={{color:'gray'}}/>  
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
              </table>
          </DragDropContext>
               </div>)
              }  
            
                </Grid> 
                <Grid item xs={12}>
                  <div style={{display:'flex',gap:'20px',justifyContent:'space-between'}}>
                  <TextField 
                    id='note'
                    name='note' 
                    multiline
                    rows={4}
                    value={note}
                    label='Invoice Note'
                    onChange={(e)=>setNote(e.target.value)}
                    sx={{ width: '50%', backgroundColor:'white' }}       
                />
  <table className="firstTable">
                  <tbody>
                    <tr style={{borderBottom:'1px solid black'}}>
                      <th style={{textAlign:'left'}}>Sub-Total</th>
                      <td  align="center">
                      <FormControl sx={{ width: '100%', backgroundColor:'white' }}>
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
                    <tr style={{borderBottom:'1px solid black'}}>
                      <th style={{textAlign:'left'}}>Shipping Fees</th>
                      <td  align="center">
                      <FormControl sx={{ width: '100%', backgroundColor:'white' }}>
                  <OutlinedInput
                
                  id='shipping'
                  size="small"
                  name='shipping' 
                  value={shipping}
                  onChange={(e)=>setShipping(e.target.value)}
                  startAdornment={<InputAdornment position="start">$</InputAdornment>}
                  />
                 </FormControl>
                        </td>
                    </tr>
                    <tr style={{borderBottom:'1px solid black'}}>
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
                    </tr>
                    <tr style={{borderBottom:'1px solid black'}}>
                      <th style={{textAlign:'left'}}>Total</th>
                      <td  align="center">
                        
                       <FormControl sx={{ width: '100%', backgroundColor:'white' }}>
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
                   <tr style={{borderBottom:'1px solid black'}}>
                       <th style={{textAlign:'left'}}>Balance Due</th>
                       <td  align="center">
                       <FormControl sx={{ width: '100%', backgroundColor:'white' }}>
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
                       <th style={{textAlign:'left'}}>Total In Words</th>
                       <td>
                       <TextField
                            name="totalW" id="totalW"
                            value={totalW} 
                            multiline
                            sx={{ width: '100%', backgroundColor:'white' }}       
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
                    onChange={(e)=>setTerms(e.target.value)}
                    sx={{ width: '60%', backgroundColor:'white' }}       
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
        saving !== 'true' ? <button type='submit' className='btnCustomer6' style={{width:'100%'}}>Save</button> : <p className='btnCustomer6' style={{width:'100%', textAlign:'center'}}>Saving...</p>
      }
      </Grid>
           </Grid>
           </form>
         </div>
         </Container>
    </Box>
    </Box>
         <Modal disableEnforceFocus disableRestoreFocus  
          open={open1}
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
             <Typography>Do you want to stop creating Invoice ? </Typography>
             <p><span className="txt2" style={{color:'red'}}>Note :</span> <span className="txt2"> If you stop creating without saving, all your changes will be lost</span></p>  </Grid>
            <br/>
            <Grid item xs={6}>
            <button type='submit' onClick={() => navigate('/InvoiceViewAdmin')} className='btnCustomer' style={{width: '100%'}}>Yes</button>
            </Grid>
            <Grid item xs={6}>
            <button type='submit' onClick={handleCloseBack} className='btnCustomer' style={{width: '100%'}}>No</button>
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
              <CustomerFormView2 onCreateOption={handleCreateCustomer} onClose={handleCloseOpenAutocomplete1}/>  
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
        open={openItemUpdate}
        onClose={handleCloseItemUpdate}
        aria-labelledby="modal-modal-title"
        aria-describedby="modal-modal-description"
      >
        <Box sx={{ ...style2, width: 800 }}>
        <BlackTooltip title="Close" placement='left'>
          <IconButton onClick={handleCloseItemUpdate} style={{ position:'relative', float:'right'}}> 
                        <Close style={{color:'#202a5a'}}/>
          </IconButton>
          </BlackTooltip>
          <br/>
          <div style={{height:'600px', padding:'20px',overflow:'hidden',overflowY:'scroll'}}>
            <ItemUpdateView2 onClose={handleCloseItemUpdate} id={idItem}/>
          </div>
        </Box>
      </Modal>
      </div>
  )
}

export default InvoiceFormClone
