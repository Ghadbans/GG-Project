import PrintHeader from '../../../component/PrintHeader';
import { normalizeImageSrc } from '../../../utils/imageSrcUtils';
import PrintFooter from '../../../component/PrintFooter';
﻿import React, { useEffect, useState } from 'react'
import SidebarDashE2 from '../../../component/SidebarDashE2';
import '../../view.css'
import '../Chartview.css'
import SearchIcon from '@mui/icons-material/Search';
import AccountCircleIcon from '@mui/icons-material/AccountCircle';
import NotificationsNoneIcon from '@mui/icons-material/NotificationsNone';
import {   Collapse, MenuItem, Grid, IconButton, Table, TableBody, TableCell, TableRow, TableHead, Paper, TableContainer, TextField, FormControl, InputLabel, Select, Typography, Autocomplete, styled, Modal, Backdrop, Fade, Box, OutlinedInput, InputAdornment, Checkbox, LinearProgress, Stepper, Step, StepLabel, Button, Accordion, AccordionSummary, AccordionDetails, Divider, Tabs, Tab, Menu, Card, CardContent  } from '@mui/material'
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { Timeline, TimelineItem, TimelineSeparator, TimelineConnector, TimelineContent, TimelineDot, TimelineOppositeContent } from '@mui/lab';
import { Add, KeyboardArrowDownOutlined, KeyboardArrowUp, KeyboardArrowUpOutlined } from '@mui/icons-material';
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
import CloseIcon from '@mui/icons-material/Close';
import EmployeeFormView from './EmployeeFormView';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import { cachedGet } from '../../../utils/apiCache';
import { computeWorkerFactorySummary, parseFactoryDate } from '../../../utils/blockFactoryCalc';
import { isDualCurrencyEmployee, extractNativeEmployeeExpenseAmounts } from '../../../utils/employeeCurrencyUtils';
import { ENDPOINT_URL } from '../../../apiConfig';
import { useNavigate, NavLink, Link } from 'react-router-dom';
import dayjs from 'dayjs';
import { TabContext, TabList, TabPanel } from '@mui/lab';
import { useDispatch, useSelector } from 'react-redux';
import { logOut, selectCurrentUser, setUser } from '../../../features/auth/authSlice';
import Logout from '../../../component/NetworkLogoutIcon';
import Loader from '../../../component/Loader';
import Close from '@mui/icons-material/Close';
import { RemoveCircleOutline } from '@mui/icons-material';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CancelIcon from '@mui/icons-material/Cancel';
import ArrowBack from '@mui/icons-material/ArrowBack';
import KeyboardArrowDown from '@mui/icons-material/KeyboardArrowDown';
import MessageAdminView from '../../MessageAdminView';
import NotificationVIewInfo from '../../NotificationVIewInfo';

import { DatePicker, LocalizationProvider } from '@mui/x-date-pickers';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { DemoContainer } from '@mui/x-date-pickers/internals/demo';
import Image from '../../../img/images.png';
import { isNativeMobile, useIsMobile } from '../../../utils/isMobile';
import MobileCardList from '../../../component/MobileCardList';
import Phone from '@mui/icons-material/Phone';
import WebIcon from '@mui/icons-material/Web';
import Email from '@mui/icons-material/Email';
import EmailIcon from '@mui/icons-material/Email';
import PhoneIcon from '@mui/icons-material/Phone';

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
function EmployeeViewAdminAll() {
  let { id } = useParams()
  const navigate = useNavigate();
  const isMobile = useIsMobile();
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

  const [employee, setEmployee] = useState([]);
  const [payRoll, setPayRoll] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [planing, setPlaning] = useState([])
  const [assignedProjects, setAssignedProjects] = useState([])
  const [factorySummary, setFactorySummary] = useState({ earned: 0, damageDeduction: 0, runs: [], damages: [] });
  const [rate, setRate] = useState(0);
  const [loadingData, setLoadingData] = useState(true);
  const apiUrl = `${ENDPOINT_URL}/employee`;

  useEffect(() => {
    const fetchE = async () => {
      try {
        const res = await axios.get(apiUrl)
        const resPRate = await axios.get(`${ENDPOINT_URL}/paymentRate`);
        (resPRate.data?.data || []).map((row) => setRate(row.paymentRate));
        if (res) {
          setEmployee((res.data?.data || []).reverse());
          setLoadingData(false)
        }
      } catch (error) {
        console.error('Error fetching data:', error);
        setLoadingData(false)
      }
    }
    fetchE()
  }, [])

  const [employeeName, setEmployeeName] = useState(null);
  const [currentEmployeeDoc, setCurrentEmployeeDoc] = useState(null);
  const [anchorEl, setAnchorEl] = React.useState(null);
  const [itemOut, setItemOut] = useState([]);
  const open = Boolean(anchorEl);
  const handleClick = (event) => {
    setAnchorEl(event.currentTarget);
  };
  const handleCloseMenu = () => {
    setAnchorEl(null);
  };

  useEffect(() => {
    const fetchEId = async () => {
      if (!id) return;
      try {
        const res = await axios.get(`${ENDPOINT_URL}/get-employee/${id}`)
        const empDoc = res.data?.data || null;
        setCurrentEmployeeDoc(empDoc);
        const isDual = isDualCurrencyEmployee(empDoc);
        const empNameStr = empDoc?.employeeName || null;
        setEmployeeName(empNameStr)
        const [resPayRoll, resPlaning, resDE, resItemOut, resRuns, resDamages, resMixer, resConfig, resProjects] = await Promise.all([
          cachedGet(`${ENDPOINT_URL}/payRoll`),
          cachedGet(`${ENDPOINT_URL}/planing`),
          cachedGet(`${ENDPOINT_URL}/expense?summary=true`),
          cachedGet(`${ENDPOINT_URL}/itemOut`),
          cachedGet(`${ENDPOINT_URL}/block-production`).catch(() => ({ data: { data: [] } })),
          cachedGet(`${ENDPOINT_URL}/block-damage`).catch(() => ({ data: { data: [] } })),
          cachedGet(`${ENDPOINT_URL}/block-mixer`).catch(() => ({ data: { data: [] } })),
          cachedGet(`${ENDPOINT_URL}/block-config`).catch(() => ({ data: { data: [] } })),
          cachedGet(`${ENDPOINT_URL}/projects`).catch(() => ({ data: { data: [] } })),
        ]);
        const allProjects = Array.isArray(resProjects.data?.data) ? resProjects.data.data : [];
        const empIdStr = String(id || '').trim();
        const empCodeStr = String(empDoc?.employeeId || '').trim();
        const empNameLower = String(empNameStr || '').trim().toLowerCase();
        setAssignedProjects(
          allProjects.filter((proj) => {
            const techs = Array.isArray(proj?.assignedTechnicians) ? proj.assignedTechnicians : [];
            return techs.some((t) => {
              if (!t) return false;
              const tId = String(t.employeeId || t._id || '').trim();
              const tName = String(t.employeeName || '').trim().toLowerCase();
              return (
                (empIdStr && tId === empIdStr) ||
                (empCodeStr && tId === empCodeStr) ||
                (empNameLower && tName === empNameLower)
              );
            });
          })
        );
        const payRollData = Array.isArray(resPayRoll.data?.data) ? resPayRoll.data.data : [];
        setPayRoll(payRollData.filter((row) => row.employeeName?.id === id))
        const planningData = Array.isArray(resPlaning.data?.data) ? resPlaning.data.data : [];
        setPlaning(planningData.filter((row) => row.employeeID === id).map((row) => ({
          ...row,
          totalWorkDay: parseFloat((row.dayPayUSd || 0) * (row.workNumber || 0)).toFixed(2)
        })));
        const expenseData = Array.isArray(resDE.data?.data) ? resDE.data.data : [];
        setExpenses(expenseData.filter((row) => row.accountName === 'Employee' && Array.isArray(row.employeeName) && row.employeeName.find((Item) => Item.idRow === id))
          .map((row) => {
            const matched = row.employeeName?.filter((Item) => Item.idRow === id) || [];
            const extracted = extractNativeEmployeeExpenseAmounts(matched, isDual);
            return {
              ...row,
              amountFC: extracted.amountFC,
              amountUSD: extracted.amountUSD,
            };
          }))
        const itemOutData = Array.isArray(resItemOut.data?.data) ? resItemOut.data.data : [];
        const formatDate1 = itemOutData.filter((row) => row.reference?._id === id)
        setItemOut(formatDate1.reverse());
        const cfgArr = resConfig.data?.data || [];
        const cfg = cfgArr.find((c) => c.blockType === 'GLOBAL') || cfgArr[0] || null;
        if (empNameStr) {
          setFactorySummary(computeWorkerFactorySummary({
            targetName: empNameStr,
            fromD: null,
            toD: null,
            allRuns: resRuns.data?.data || [],
            allDamages: resDamages.data?.data || [],
            allMixer: resMixer.data?.data || [],
            config: cfg,
          }));
        } else {
          setFactorySummary({ earned: 0, damageDeduction: 0, runs: [], damages: [] });
        }
      } catch (error) {
        console.error('Error fetching data:', error);
        setLoadingData(false)
      }
    }
    fetchEId()
  }, [id])


  const planingObject = Array.isArray(planing) ? planing?.reduce((acc, item) => {
    const projId = item.projectName?._id;
    const name = item.projectName?.name;
    const dayPay = item.dayPayUSd;
    if (projId) {
      if (!acc[projId]) {
        acc[projId] = { id: projId, name, dayPay, workD: 0, total: 0 }
      }
      acc[projId].total = Number((acc[projId].total + parseFloat(item.totalWorkDay || 0)).toFixed(2))
      acc[projId].workD = Number((acc[projId].workD + parseFloat(item.workNumber || 0)).toFixed(2))
    }
    return acc
  }, {}) : {};

  const planingArray = planingObject ? Object.keys(planingObject).map((row) => planingObject[row]) : [];


  const [images, setImages] = useState(null);
  const [imagesURL, setImagesURL] = useState('');
  useEffect(() => {
    const fetchImages = async () => {
      if (employeeName !== null) {
        try {
          const resp = await axios.get(`${ENDPOINT_URL}/get-image/${employeeName}`);
          if (resp && resp.data) {
            setImages(resp.data?.data);
            if (resp.data?.data && resp.data?.data?.data) {
              const buffer = new Uint8Array(resp.data?.data?.data?.data)
              const bold = new Blob([buffer], { type: `${resp.data?.data?.contentType}` })
              const reader = new FileReader();
              reader.readAsDataURL(bold)
              reader.onloadend = () => {
                setImagesURL(reader.result)
              };
            }
          }
        } catch (error) {
          console.log(error)
        }
      }
    }
    fetchImages()
  }, [employeeName])

  const [show, setShow] = useState(1);
  const handleShow = (e) => {
    setShow(e);
  }
  const [expanded, setExpanded] = React.useState(false);

  const handleChange = (panel) => (event, isExpanded) => {
    setExpanded(isExpanded ? panel : false);
  };
  {/** Filter VIew Start */ }
  const [show2, setShow2] = useState(1);
  const handleShow2 = (e) => {
    setShow2(e);
  }

  {/** search && Tab */ }
  const [value, setValue] = useState(0);
  const [value2, setValue2] = useState(0);
  useEffect(() => {
    const selectedIndex = employee.findIndex(row => row._id === id);
    if (selectedIndex !== -1) {
      setValue(selectedIndex)
    }
  }, [employee, id])
  const handleChange3 = (e, newValue) => {
    setValue(newValue)
  }
  const handleChange2 = (e, newValue) => {
    setValue2(newValue)
  }
  const [search, setSearch] = useState('');
  const handleSearch = (e) => {
    const value = e.target.value
    setSearch(value)
  }
  const [value3, setValue3] = React.useState('1');

  useEffect(() => {
    const result = localStorage.getItem('TabEmployee')
    if (result) {
      setValue3(result)
    }
  }, [])
  const handleChange4 = (event, newValue) => {
    const changeValue = newValue
    setValue3(changeValue);
    localStorage.setItem('TabEmployee', changeValue)
  };
  const newArray = search !== '' ? employee.filter((row) =>
    row.employeeName.toLowerCase().includes(search.toLowerCase()) ||
    row.department && row.department.toLowerCase().includes(search.toLowerCase()) ||
    row.employeeRole && row.employeeRole.toLowerCase().includes(search.toLowerCase()) ||
    row.employeeAddress && row.employeeAddress.toLowerCase().includes(search.toLowerCase())
  ) : employee
  {/** search && Tab End */ }
  {/** Filter VIew End */ }
  {/** Comments starts */ }
  const [show1, setShow1] = useState(1);
  const handleShow1 = (e) => {
    setShow1(e);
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
  const [loadingOpenModalPicture, setLoadingOpenModalPicture] = useState(false);
  const [loadingOpenModalDelete, setLoadingOpenModalDelete] = useState(false);
  const [ErrorOpenModal, setErrorOpenModal] = useState(false);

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
  const handleClosePicture = () => {
    window.location.reload();
  }
  const handleCloseError = () => {
    setErrorOpenModal(false);
  }
  {/** Loading End */ }
  const [uploadedImage, setUploadedImage] = useState('')
  const [uploadedImageURL, setUploadedImageURL] = useState('')
  function handleBase64(e) {
    let reader = new FileReader();
    reader.readAsDataURL(e.target.files[0]);
    reader.onload = () => {
      setUploadedImage(reader.result)
    }
    reader.onerror = error => {
      console.log("error", error)
    }
    setUploadedImageURL(e.target.files[0]);
  }
  const handleShowInput = () => {
    setUploadedImage('')
  }
  const handleImageSubmit = async (e) => {
    e.preventDefault()
    const formData = new FormData();
    formData.append('image', uploadedImageURL);
    formData.append('employeeName', employeeName);
    try {
      await axios.post(`${ENDPOINT_URL}/upload-image`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      })
      handleOpenPicture();
    } catch (error) {
      handleError();
    }
  }
  const handleDeleteImage = async (e) => {
    e.preventDefault()
    if (images !== null) {
      try {
        const res = await axios.delete(`${ENDPOINT_URL}/delete-image/${images._id}`)
        if (res) {
          handleOpenDelete()
        }
      } catch (error) {
        console.log(error)
      }
    }

  }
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
  const isDualEmp = isDualCurrencyEmployee(currentEmployeeDoc || employee.find((e) => e._id === id), employee);
  const totalPayrollPaidFC = payRoll.reduce((sum, row) => sum + (parseFloat(row?.amountPayFC) || 0), 0);
  const totalPayrollPaidUSD = payRoll.reduce((sum, row) => sum + (parseFloat(row?.amountPayUSD) || 0), 0);

  const allTransaction = [];

  payRoll.forEach(row => {
    const paidFC = parseFloat(row.amountPayFC || 0);
    const paidUSD = parseFloat(row.amountPayUSD || 0);
    const hasSettlement = paidFC > 0 || paidUSD > 0;
    allTransaction.push({
      type: 'PaySlip',
      month: row.month,
      date: row.payDate,
      number: row.payNumber,
      description: isDualEmp && hasSettlement ? 'Payroll Settlement' : 'Net Payable',
      amountFC: isDualEmp ? (hasSettlement ? paidFC : parseFloat(row.totalNet || 0)) : row.totalNet,
      amountUSD: isDualEmp ? (hasSettlement ? paidUSD : 0) : row.totalPaidDollars,
    })
  })
  expenses.forEach(row => {
    allTransaction.push({
      type: 'Expenses',
      month: row.expenseDate,
      date: row.expenseDate,
      number: row.expenseNumber,
      description: (row.expenseCategory?.expensesCategory || (typeof row.expenseCategory === 'string' ? row.expenseCategory : 'N/A')) + ' / ' + (row.description || ''),
      amountFC: row.amountFC || 0,
      amountUSD: row.amountUSD || 0,
    })
  })
  const [selectOptions, setSelectOptions] = useState('');
  const [startDate, setStartDate] = useState(() => {
    const date = new Date()
    return date
  });

  let totalFC = 0
  let totalUSD = 0
  const filterTransanction = allTransaction?.filter((row) => dayjs(row.month).format('MMMM/YYYY') === dayjs(startDate).format('MMMM/YYYY'))
  const totalGFC = filterTransanction.length > 0 ? filterTransanction.reduce((sum, row) => sum + (parseFloat(row.amountFC) || 0), 0) : 0
  const totalGUSD = filterTransanction.length > 0 ? filterTransanction.reduce((sum, row) => sum + (parseFloat(row.amountUSD) || 0), 0) : 0
  const monthRow = allTransaction.filter((row) => dayjs(row.month).format('MMMM/YYYY') === dayjs(startDate).format('MMMM/YYYY')).sort((a, b) => new Date(a.date) - new Date(b.date)).map((row, i) => {
    if (row.type === 'PaySlip') {
      totalFC += parseFloat(row.amountFC) || 0
      totalUSD += parseFloat(row.amountUSD) || 0
    } else if (row.type === 'Expenses') {
      totalFC += parseFloat(row.amountFC) || 0
      totalUSD += parseFloat(row.amountUSD) || 0
    }
    if (isDualEmp) {
      return (
        <tr key={i}>
          <td style={{ textAlign: 'left', borderBottom: '1px solid #DDD' }}>{dayjs(row.date).format('DD/MM/YYYY')}</td>
          <td style={{ textAlign: 'left', borderBottom: '1px solid #DDD' }}>{row.type}</td>
          <td style={{ textAlign: 'left', borderBottom: '1px solid #DDD' }}>
            <span>{row.type === 'PaySlip' && (row.description + ' REf PAY-0' + row.number)}</span>
            <span>{row.type === 'Expenses' && ('Ref D-0' + row.number + ' / ' + row.description)}</span>
          </td>
          <td style={{ textAlign: 'right', borderBottom: '1px solid #DDD', color: (parseFloat(row.amountFC) || 0) > 0 ? '#1e3a8a' : '#94a3b8', fontWeight: (parseFloat(row.amountFC) || 0) > 0 ? 600 : 400 }}>
            {(parseFloat(row.amountFC) || 0) > 0 ? `FC ${parseFloat(row.amountFC).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}` : '—'}
          </td>
          <td style={{ textAlign: 'right', borderBottom: '1px solid #DDD', color: (parseFloat(row.amountUSD) || 0) > 0 ? '#15803d' : '#94a3b8', fontWeight: (parseFloat(row.amountUSD) || 0) > 0 ? 600 : 400 }}>
            {(parseFloat(row.amountUSD) || 0) > 0 ? `$${parseFloat(row.amountUSD).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}` : '—'}
          </td>
          <td style={{ textAlign: 'right', borderBottom: '1px solid #DDD', fontWeight: 600 }}>
            {`FC ${parseFloat(totalFC || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`}
          </td>
          <td style={{ textAlign: 'right', borderBottom: '1px solid #DDD', fontWeight: 600 }}>
            {`$${parseFloat(totalUSD || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`}
          </td>
        </tr>
      );
    }
    return (
      <tr key={i}>
        <td style={{ textAlign: 'left', borderBottom: '1px solid #DDD' }}>{dayjs(row.date).format('DD/MM/YYYY')}</td>
        <td style={{ textAlign: 'left', borderBottom: '1px solid #DDD' }}>{row.type}</td>
        <td style={{ textAlign: 'left', borderBottom: '1px solid #DDD' }}>
          <span>{row.type === 'PaySlip' && (row.description + ' REf PAY-0' + row.number)}</span>
          <span>{row.type === 'Expenses' && ('Ref D-0' + row.number + ' / ' + row.description)}</span>
        </td>
        <td style={{ textAlign: 'left', borderBottom: '1px solid #DDD' }}>{row.type === 'PaySlip' ? `FC ${parseFloat(row.amountFC || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}` + ` ($${parseFloat(row.amountUSD || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')})` : ''}</td>
        <td style={{ textAlign: 'left', borderBottom: '1px solid #DDD' }}>{row.type === 'Expenses' ? `FC ${parseFloat(row.amountFC || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}` + ` ($${parseFloat(row.amountUSD || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')})` : ''}</td>
        <td style={{ textAlign: 'left', borderBottom: '1px solid #DDD' }}>{`FC ${parseFloat(totalFC || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}` + ` ($${parseFloat(totalUSD || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')})`}</td>
      </tr>
    )
  })
  const [search3, setSearch3] = useState('');

  const handleSearch3 = (e) => {
    const value = e.target.value
    setSearch3(value)
  }
  const newArray3 = search3 !== '' ? itemOut.filter((row) =>
    row.reason.toLowerCase().includes(search3.toLowerCase()) ||
    row.reference.referenceName.toLowerCase().includes(search3.toLowerCase()) ||
    row.itemsQtyArray.some((Item) => Item.itemName.itemName.toLowerCase().includes(search3.toLowerCase())) ||
    row.itemsQtyArray.some((Item) => Item.itemDescription.toLowerCase().includes(search3.toLowerCase())) ||
    dayjs(row.itemOutDate).format('DD/MM/YYYY').includes(search3)
  ) : itemOut
  const totalReturnTotal = newArray3.length > 0 ? newArray3.reduce((acc, row) => { return acc + row.itemsQtyArray.reduce((sum, item) => sum + parseFloat(item.newItemOut), 0) }, 0) : 0

  {/** Comments end */ }
  const [sideBar, setSideBar] = React.useState(true);
  const toggleDrawer = () => {
    setSideBar(!sideBar);
  };

  function Row(props) {
    const { row } = props;
    const [open, setOpen] = React.useState(false);

    return (
      <React.Fragment>
        <TableRow sx={{ '& > *': { borderBottom: 'unset' } }}>
          <TableCell>
            <IconButton
              aria-label="expand row"
              size="small"
              onClick={() => setOpen(!open)}
            >
              {open ? <KeyboardArrowUpOutlined /> : <KeyboardArrowDownOutlined />}
            </IconButton>
          </TableCell>
          <TableCell component="th" scope="row">
            Salary Slip for the month Of: {dayjs(row.month).format('MMMM-YYYY')}
          </TableCell>
          <TableCell align="right">{row.daysW} Days</TableCell>
          <TableCell align="right">
            {isDualEmp ? (
              <span>
                <span style={{ color: '#1e3a8a', fontWeight: 700 }}>FC {parseFloat(row.amountPayFC || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</span>
                {' | '}
                <span style={{ color: '#15803d', fontWeight: 700 }}>${parseFloat(row.amountPayUSD || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</span>
              </span>
            ) : (
              <>FC {parseFloat(row.totalPaid || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')} <span>($<span>{parseFloat((row.totalPaid || 0) / (row.rate || 1)).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</span>)</span></>
            )}
          </TableCell>
        </TableRow>
        <TableRow>
          <TableCell style={{ paddingBottom: 0, paddingTop: 0 }} colSpan={6}>
            <Collapse in={open} timeout="auto" unmountOnExit>
              <Box sx={{ margin: 1 }}>
                <Typography variant="h6" gutterBottom component="div">
                  History
                </Typography>
                <table className="secondTable" style={{ fontSize: '80%', marginBottom: '0px', border: '1px solid #DDD' }}>
                  <thead>
                    <tr>
                      <th style={{ padding: '5px', border: '1px solid #DDD', color: 'black', backgroundColor: '#e8f7fe' }}>Earning (FC)</th>
                      <th style={{ padding: '5px', border: '1px solid #DDD', color: 'black', backgroundColor: '#e8f7fe' }}>Actual Salary (FC)</th>
                      <th style={{ padding: '5px', border: '1px solid #DDD', color: 'black', backgroundColor: '#e8f7fe' }}>Earnings (FC)</th>
                      <th style={{ padding: '5px', border: '1px solid #DDD', color: 'black', backgroundColor: '#e8f7fe' }} colSpan={2}>Deductions (FC)</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td style={{ width: '200px', border: '1px solid #DDD', color: 'black' }}>Basic wage</td>
                      <td style={{ width: '200px', border: '1px solid #DDD', color: 'black' }}>
                        <span>{parseFloat(row.basicSalary || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')} </span> <span>($<span>{parseFloat((row.basicSalary || 0) / (row.rate || 1)).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</span>)</span>
                      </td>
                      <td style={{ width: '200px', border: '1px solid #DDD', color: 'black' }}>
                        <span>{parseFloat(row.earningSalary || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</span> <span>($<span>{parseFloat((row.earningSalary || 0) / (row.rate || 1)).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</span>)</span>
                      </td>
                      <td style={{ width: '200px', border: '1px solid #DDD', color: 'black' }}>In advanced allowances </td>
                      <td style={{ width: '200px', border: '1px solid #DDD', color: 'black' }}>
                        <span>{parseFloat(row.advancedSalary || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')} </span> <span>($<span>{parseFloat((row.advancedSalary || 0) / (row.rate || 1)).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</span>)</span>
                      </td>
                    </tr>
                    <tr>
                      <td style={{ width: '200px', border: '1px solid #DDD', color: 'black' }}>Transport allowances</td>
                      <td style={{ width: '200px', border: '1px solid #DDD', color: 'black' }}>
                        <span>{parseFloat(row.basicTransport || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')} </span> <span>($<span>{parseFloat((row.basicTransport || 0) / (row.rate || 1)).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</span>)</span>
                      </td>
                      <td style={{ width: '200px', border: '1px solid #DDD', color: 'black' }}>
                        <span>{parseFloat(row.transportEarning || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')} </span> <span>($<span>{parseFloat((row.transportEarning || 0) / (row.rate || 1)).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</span>)</span>
                      </td>
                      <td style={{ width: '200px', border: '1px solid #DDD', color: 'black' }}>Transport</td>
                      <td style={{ width: '200px', border: '1px solid #DDD', color: 'black' }}>
                        <span>{parseFloat(row.transportDeduction || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')} </span> <span>($<span>{parseFloat((row.transportDeduction || 0) / (row.rate || 1)).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</span>)</span>
                      </td>
                    </tr>
                    <tr>
                      <td style={{ width: '200px', border: '1px solid #DDD', color: 'black' }}>Food allowances</td>
                      <td style={{ width: '200px', border: '1px solid #DDD', color: 'black' }}>
                        <span>{parseFloat(row.foodBasic || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</span> <span>($<span>{parseFloat((row.foodBasic || 0) / (row.rate || 1)).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</span>)</span>
                      </td>
                      <td style={{ width: '200px', border: '1px solid #DDD', color: 'black' }}>
                        <span>{parseFloat(row.foodEarning || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')} </span> <span>($<span>{parseFloat((row.foodEarning || 0) / (row.rate || 1)).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</span>)</span>
                      </td>
                      <td style={{ width: '200px', border: '1px solid #DDD', color: 'black' }}>Food</td>
                      <td style={{ width: '200px', border: '1px solid #DDD', color: 'black' }}>
                        <span>{parseFloat(row.foodDeduction || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')} </span> <span>($<span>{parseFloat((row.foodDeduction || 0) / (row.rate || 1)).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</span>)</span>
                      </td>
                    </tr>
                    <tr>
                      <td style={{ width: '200px', border: '1px solid #DDD', color: 'black' }}>Bounce allowances 3%</td>
                      <td style={{ width: '200px', border: '1px solid #DDD', color: 'black' }}>
                        <span>{parseFloat(row.bounceAllowances || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')} </span> <span>($<span>{parseFloat((row.bounceAllowances || 0) / (row.rate || 1)).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</span>)</span>
                      </td>
                      <td style={{ width: '200px', border: '1px solid #DDD', color: 'black' }}>
                        <span>{parseFloat(row.bounceAllowancesEarning || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</span> <span>($<span>{parseFloat((row.bounceAllowancesEarning || 0) / (row.rate || 1)).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</span>)</span>
                      </td>
                      <td style={{ width: '200px', border: '1px solid #DDD', color: 'black' }}>Loan recovery</td>
                      <td style={{ width: '200px', border: '1px solid #DDD', color: 'black' }}>

                        <span>{parseFloat(row.loan || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')} </span> <span>($<span>{parseFloat((row.loan || 0) / (row.rate || 1)).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</span>)</span>
                      </td>
                    </tr>
                    <tr>
                      <td style={{ width: '200px', border: '1px solid #DDD', color: 'black' }}>Other</td>
                      <td style={{ width: '200px', border: '1px solid #DDD', color: 'black' }}>
                        <span>{parseFloat(row.other || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</span> <span>($<span>{parseFloat((row.other || 0) / (row.rate || 1)).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</span>)</span>
                      </td>
                      <td style={{ width: '200px', border: '1px solid #DDD', color: 'black' }}>
                        <span>{parseFloat(row.otherEarning || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')} </span> <span>($<span>{parseFloat((row.otherEarning || 0) / (row.rate || 1)).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</span>)</span>
                      </td>
                      <td style={{ width: '200px', border: '1px solid #DDD', color: 'black' }}>Item lost recovery</td>
                      <td style={{ width: '200px', border: '1px solid #DDD', color: 'black' }}>
                        <span>{parseFloat(row.itemLost || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')} </span> <span>($<span>{parseFloat((row.itemLost || 0) / (row.rate || 1)).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</span>)</span>
                      </td>
                    </tr>
                  </tbody>
                </table>
                <table className="secondTable" style={{ fontSize: '80%', marginBottom: '5px', border: '1px solid #DDD', color: 'black' }}>
                  <tbody>
                    <tr>
                      <td style={{ padding: '5px', border: '1px solid #DDD', color: 'black', textAlign: 'center' }} colSpan={6}>Total (Basic, Earning & Deduction)</td>
                    </tr>
                    <tr>
                      <td style={{ width: '200px', border: '1px solid #DDD', color: 'black' }} colSpan={2}><span>Total Basic:</span> <span> FC {parseFloat(row.totalActualSalary || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</span> <span>($<span>{parseFloat((row.totalActualSalary || 0) / (row.rate || 1)).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</span>)</span></td>
                      <td style={{ width: '200px', border: '1px solid #DDD', color: 'black' }} colSpan={2}><span>Total Earning:</span> <span> FC {parseFloat(row.totalActualEarning || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</span> <span>($<span>{parseFloat((row.totalActualEarning || 0) / (row.rate || 1)).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</span>)</span></td>
                      <td style={{ width: '200px', border: '1px solid #DDD', color: 'black' }} colSpan={2}><span>Total Deduction:</span> <span> FC {parseFloat(row.totalActualDeduction || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</span> <span>($<span>{parseFloat((row.totalActualDeduction || 0) / (row.rate || 1)).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</span>)</span></td>
                    </tr>
                    <tr>
                      <td style={{ padding: '5px', border: '1px solid #DDD', color: 'black', textAlign: 'center' }} colSpan={6}>Total (Paid)</td>
                    </tr>
                    <tr>
                      <td style={{ border: '1px solid #DDD' }} colSpan={2}>Net payable</td>
                      <td style={{ width: '200px', border: '1px solid #DDD', color: 'black' }} colSpan={4}>FC {parseFloat(row.totalNet || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')} <span>($<span>{parseFloat(row.totalPaidDollars || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</span>)</span></td>
                    </tr>
                    <tr>
                      <td style={{ border: '1px solid #DDD' }} colSpan={2}>Deduction</td>
                      <td style={{ width: '200px', border: '1px solid #DDD', color: 'black' }} colSpan={4}>FC {parseFloat(row.totalActualDeduction || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')} <span>($<span>{parseFloat((row.totalActualDeduction || 0) / (row.rate || 1)).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</span>)</span></td>
                    </tr>
                    <tr>
                      <td style={{ border: '1px solid #DDD' }} colSpan={2}>Overtime & Bonus</td>
                      <td style={{ width: '200px', border: '1px solid #DDD', color: 'black' }} colSpan={4}>FC {parseFloat(row.bonus || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')} <span>($<span>{parseFloat((row.bonus || 0) / (row.rate || 1)).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</span>)</span></td>
                    </tr>
                    <tr>
                      <td style={{ border: '1px solid #DDD' }} colSpan={2}>Total Generale</td>
                      <td style={{ width: '200px', border: '1px solid #DDD', color: 'black' }} colSpan={4}>FC {parseFloat(row.totalPaid || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')} <span>($<span>{parseFloat((row.totalPaid || 0) / (row.rate || 1)).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</span>)</span></td>
                    </tr>
                    {isDualEmp && (
                      <>
                        <tr>
                          <td style={{ border: '1px solid #DDD', fontWeight: 'bold', color: '#1e3a8a' }} colSpan={2}>Settlement Paid (FC)</td>
                          <td style={{ width: '200px', border: '1px solid #DDD', fontWeight: 'bold', color: '#1e3a8a' }} colSpan={4}>FC {parseFloat(row.amountPayFC || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</td>
                        </tr>
                        <tr>
                          <td style={{ border: '1px solid #DDD', fontWeight: 'bold', color: '#15803d' }} colSpan={2}>Settlement Paid ($)</td>
                          <td style={{ width: '200px', border: '1px solid #DDD', fontWeight: 'bold', color: '#15803d' }} colSpan={4}>${parseFloat(row.amountPayUSD || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</td>
                        </tr>
                      </>
                    )}
                  </tbody>
                </table>
              </Box>
            </Collapse>
          </TableCell>
        </TableRow>
      </React.Fragment>
    );
  }
  function Row2(props) {
    const { row } = props;
    const { index } = props;
    const [open, setOpen] = React.useState(false);

    return (
      <React.Fragment>
        <TableRow sx={{ '& > *': { borderBottom: 'unset' } }}>
          <TableCell>
            <IconButton
              aria-label="expand row"
              size="small"
              onClick={() => setOpen(!open)}
            >
              {open ? <KeyboardArrowUpOutlined /> : <KeyboardArrowDownOutlined />}
            </IconButton>
          </TableCell>
          <TableCell component="th" scope="row">{index + 1}</TableCell>
          <TableCell align="center">{row.name}</TableCell>
          <TableCell align="center">{Number(Number(row.workD || 0).toFixed(2))}</TableCell>
          <TableCell align="center">${row.dayPay}</TableCell>
          <TableCell align="right">${parseFloat(row.total || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</TableCell>
        </TableRow>
        <TableRow>
          <TableCell style={{ paddingBottom: 0, paddingTop: 0 }} colSpan={6}>
            <Collapse in={open} timeout="auto" unmountOnExit>
              <Box sx={{ margin: 1 }}>
                <Typography variant="h6" gutterBottom component="div">
                  History
                </Typography>
                <table>
                  <thead>
                    <tr>
                      <th style={{ border: '1px solid gray' }}>Date</th>
                      <th style={{ border: '1px solid gray' }}>Status</th>
                      <th style={{ border: '1px solid gray' }}>Task</th>
                      <th style={{ border: '1px solid gray' }}>Description</th>
                    </tr>
                  </thead>
                  <tbody>
                    {
                      planing?.filter((row1) => row1.projectName?._id === row.id)?.map((row1) => (
                        <tr key={row1._id}>
                          <td style={{ border: '1px solid gray' }}> {dayjs(row1.planingDate).format('DD/MM/YYYY')}</td>
                          <td style={{ border: '1px solid gray' }}> {row1.status}</td>
                          <td style={{ border: '1px solid gray' }}> {row1.planingTask}</td>
                          <td style={{ border: '1px solid gray' }}> {row1.planingDescription}</td>
                        </tr>
                      ))
                    }
                  </tbody>
                </table>
              </Box>
            </Collapse>
          </TableCell>
        </TableRow>
      </React.Fragment>
    );
  }

  if (isMobile) {
    return loadingData ? (
      <div style={{ position: 'relative', top: '120px', textAlign: 'center' }}>
        <Loader />
      </div>
    ) : (
      <Box sx={{ width: '100%', py: 1 }}>
        <MobileCardList
          type="employees"
          data={employee}
          searchPlaceholder="Search employees by name, role, department..."
          totalCount={employee.length}
        />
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
              Employee Information
            </Typography>
            <IconButton onClick={() => navigate('/TewmViewAdmin')}>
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
            <SidebarDashE2 />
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
              </div> : isNativeMobile() ? (
                <MobileCardList
                  type="employees"
                  data={employee}
                  searchPlaceholder="Search employees by name, role, department..."
                  totalCount={employee.length}
                />
              ) : (
                <div >
                  <Grid container spacing={2}>

                    {show1 === 1 ?
                      <Grid item xs={3}>
                        {
                          show2 === 1 ? (
                            <div className='itemInfoContainer'>
                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <div style={{ display: 'flex', padding: '5px', alignItems: 'center' }}>
                                  <Checkbox />
                                  <Typography variant='h6' sx={{ fontWeight: 'bold', fontSize: '20px' }}>All Employee</Typography>
                                </div>
                                <div style={{ padding: '20px' }}>
                                  <p className='btnCustomer1' onClick={() => handleShow2(2)}>Filter</p>
                                </div>
                              </div>
                              <div style={{ height: 'calc(100vh - 170px)', overflow: 'hidden', overflowY: 'auto', width: '100%' }}>
                                <Tabs
                                  value={value}
                                  onChange={handleChange3}
                                  orientation="vertical"
                                  sx={{
                                    '& .MuiTabs-indicator': {
                                      backgroundColor: 'white',
                                      height: '0px'
                                    }
                                  }}
                                >
                                  {employee?.map((row, index) => (
                                    <Tab
                                      key={index}
                                      label={row.employeeName ? row.employeeName : ''}
                                      component={Link}
                                      to={`/EmployeeViewAdminAll/${row._id}`}
                                      sx={{
                                        '&.Mui-selected': {
                                          color: 'white',
                                          backgroundColor: '#30368a',
                                          borderRadius: '10px'
                                        }
                                      }}
                                    />
                                  ))}
                                </Tabs>
                              </div>
                            </div>
                          ) : ''
                        }
                        {
                          show2 === 2 ? (
                            <div className='itemInfoContainer'>
                              <Grid container style={{ alignItems: 'center', padding: '10px' }} spacing={3}>
                                <Grid item xs={10}>
                                  <TextField
                                    label='search'
                                    id='search'
                                    value={search}
                                    variant="standard"
                                    onChange={handleSearch}
                                  />
                                </Grid>
                                <Grid item xs={2}>
                                  <ViewTooltip title="Close" placement='bottom'>
                                    <IconButton onClick={() => handleShow2(1)} style={{ position: 'relative', float: 'right' }}>
                                      <Close style={{ color: '#30368a' }} />
                                    </IconButton>
                                  </ViewTooltip>
                                </Grid>
                              </Grid>

                              <div style={{ height: 'calc(100vh - 170px)', overflow: 'hidden', overflowY: 'auto', width: '100%' }}>
                                <Tabs
                                  value={value2}
                                  onChange={handleChange2}
                                  orientation="vertical"
                                  sx={{
                                    '& .MuiTabs-indicator': {
                                      backgroundColor: '#30368a'
                                    }
                                  }}
                                >
                                  {newArray?.map((row, index) => (
                                    <Tab
                                      key={index}
                                      label={row.employeeName ? row.employeeName : ''}
                                      component={Link}
                                      to={`/EmployeeViewAdminAll/${row._id}`}
                                      sx={{
                                        '&.Mui-selected': {
                                          color: '#30368a'
                                        }
                                      }}
                                    />
                                  ))}
                                </Tabs>
                              </div>
                            </div>
                          ) : ''
                        }

                      </Grid> :
                      ""}
                    <Grid item xs={9}>
                      <div className='itemInfoContainer2'>
                        {employee?.filter(row => row._id === id)?.map((row) => (
                          <div key={row._id}>
                            <div className='itemInfoContainer2Head'>
                              <div>
                                <Typography style={{ fontWeight: 'bold', fontSize: '20px' }}>{(row.employeeName || "").toUpperCase()} {row.employeeId !== undefined ? "/" + row.employeeId : ''}</Typography>
                              </div>
                              <Typography
                                color={
                                  row.status === "Resign"
                                    ? "#801313" :
                                    row.status === "Suspended"
                                      ? "#fb8c00" :
                                      row.status === "Fired"
                                        ? "red" :
                                        row.status === "Employed"
                                          ? "blue" : "black"
                                }
                              >
                                {row.status !== undefined ? row.status : 'Undefined'}
                              </Typography>
                              <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                                <Button
                                  aria-controls={open ? 'demo-customized-menu' : undefined}
                                  aria-haspopup="true"
                                  aria-expanded={open ? 'true' : undefined}
                                  variant="contained"
                                  disableElevation
                                  onClick={handleClick}
                                  endIcon={<KeyboardArrowDown />}
                                  sx={{
                                    bgcolor: 'gray', '&:hover': {
                                      color: 'gray',
                                      bgcolor: 'white',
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
                                  <MenuItem sx={{ width: '100%' }}>
                                    <NavLink to={`/EmployeeUpdateView/${row._id}`} className='LinkName' style={{ display: 'flex', gap: '20px', alignItems: 'center', color: 'gray' }}>
                                      <EditIcon />
                                      <Typography>Edit</Typography>
                                    </NavLink>
                                  </MenuItem>
                                  <Divider />
                                  <MenuItem onClick={() => handleShow1(2)}> <span style={{ color: 'gray' }}>Comments</span> </MenuItem>
                                  <MenuItem onClick={() => handleShow1(3)}> <span style={{ color: 'gray' }}>History</span></MenuItem>
                                </Menu>
                              </div>
                            </div>
                            <Box>
                              <TabContext
                                value={value3}
                              >
                                <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
                                  <TabList
                                    onChange={handleChange4}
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
                                      label="Personal"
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
                                      label="Planing"
                                      value="5"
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
                                      label="PayRoll"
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
                                      label="Report"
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
                                    <Tab
                                      label="Tools"
                                      value="6"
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
                                      label={`FACTORY (${factorySummary.runs.length})`}
                                      value="7"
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

                                  <Card sx={{ width: '100%', fontSize: '20px' }}>
                                    <CardContent>
                                      <table>
                                        <tbody>
                                          <tr>
                                            <td>Name</td>
                                            <td>{(row.employeeName || "").toUpperCase()}</td>
                                          </tr>
                                          <tr>
                                            <td>Join Date</td>
                                            <td>{dayjs(row.joinDate).format('DD/MMMM/YYYY')}</td>
                                          </tr>
                                          <tr>
                                            <td>Status</td>
                                            <td><Typography
                                              color={
                                                row.status === "Resign"
                                                  ? "#801313" :
                                                  row.status === "Suspended"
                                                    ? "#fb8c00" :
                                                    row.status === "Fired"
                                                      ? "red" :
                                                      row.status === "Employed"
                                                        ? "blue" : "black"
                                              }
                                            >
                                              {row.status !== undefined ? row.status : 'Undefined'}{row.reason1 !== undefined ? ': ' + row.reason1 : ''}
                                            </Typography>
                                            </td>
                                          </tr>
                                        </tbody>
                                        <tbody>
                                          <tr>
                                            <td colSpan={2} style={{ textAlign: 'center' }}>Department & Grade</td>
                                          </tr>
                                          <tr>
                                            <td>Department</td>
                                            <td>{row.department}</td>
                                          </tr>
                                          <tr>
                                            <td>Grade</td>
                                            <td>{row.employeeRole}</td>
                                          </tr>
                                        </tbody>
                                        <tbody>
                                          <tr>
                                            <td colSpan={2} style={{ textAlign: 'center' }}>Employee Contact</td>
                                          </tr>
                                          <tr>
                                            <td>Email</td>
                                            <td>{row.employeeEmail}</td>
                                          </tr>
                                          <tr>
                                            <td>Phone</td>
                                            <td>{row.employeePhone}</td>
                                          </tr>
                                          <tr>
                                            <td>Address</td>
                                            <td>{row.employeeAddress}</td>
                                          </tr>
                                        </tbody>
                                        {
                                          user.data.role === 'CEO' ?
                                            <tbody>
                                              <tr>
                                                <td colSpan={2} style={{ textAlign: 'center' }}>Salary Information</td>
                                              </tr>
                                              <tr>
                                                <td>Basic wage</td>
                                                <td>FC {parseFloat(row.salary || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</td>
                                              </tr>
                                              <tr>
                                                <td>Transport allowances</td>
                                                <td>FC {parseFloat(row.basicTransport || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</td>
                                              </tr>
                                              <tr>
                                                <td>Food allowances</td>
                                                <td>FC {parseFloat(row.foodBasic || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</td>
                                              </tr>
                                              <tr>
                                                <td>Bounce allowances 3%</td>
                                                <td>FC {parseFloat(row.bounceAllowances || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</td>
                                              </tr>
                                              <tr>
                                                <td>other</td>
                                                <td>FC {parseFloat(row.other || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</td>
                                              </tr>
                                              <tr>
                                                <td>Total Salary</td>
                                                <td>FC {parseFloat(Number(row.salary || 0) + Number(row.basicTransport || 0) + Number(row.foodBasic || 0) + Number(row.bounceAllowances || 0) + Number(row.other || 0)).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')} ($ {parseFloat((Number(row.salary || 0) + Number(row.basicTransport || 0) + Number(row.foodBasic || 0) + Number(row.bounceAllowances || 0) + Number(row.other || 0)) / (rate || 1)).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')})</td>
                                              </tr>
                                            </tbody> : <tbody></tbody>
                                        }
                                      </table>
                                      <table style={{ marginBottom: '5px' }}>
                                        {
                                          user.data.role === 'CEO' ?
                                            <tbody>
                                              <tr>
                                                <td style={{ textAlign: 'center' }}>Description</td>
                                              </tr>
                                              <tr>
                                                <td>
                                                  <span>
                                                    <pre style={{ fontFamily: 'system-ui', color: 'black', fontSize: '15px' }}>{row.description}</pre>
                                                  </span>
                                                </td>
                                              </tr>
                                            </tbody> : <tbody></tbody>
                                        }
                                      </table>

                                    </CardContent>
                                  </Card>
                                </TabPanel>
                                <TabPanel value="2" sx={{ height: 'calc(100vh - 230px)', overflow: 'hidden', overflowY: 'auto' }}>
                                  <Card sx={{ width: '100%', fontSize: '20px' }}>
                                    <CardContent>
                                      <table >
                                        <tbody>
                                          <tr>
                                            <td colSpan={2} style={{ textAlign: 'center' }}>Personal Information</td>
                                          </tr>
                                        </tbody>
                                        <tbody>
                                          <tr>
                                            <td>Date of Birth</td>
                                            <td>{dayjs(row.dateOfBirth).format('DD/MM/YYYY')}</td>
                                          </tr>
                                          <tr>
                                            <td>Gender</td>
                                            <td>{row.Gender}</td>
                                          </tr>
                                          <tr>
                                            <td>Status</td>
                                            <td>{row.statusMarital}</td>
                                          </tr>
                                        </tbody>
                                        <tbody>
                                          <tr>
                                            <td>Id</td>
                                            <td>{row.identifier}</td>
                                          </tr>
                                          <tr>
                                            <td>Id N</td>
                                            <td>{row.identifierNumber}</td>
                                          </tr>
                                          <tr>
                                            <td>EXP Id Date</td>
                                            <td>{dayjs(row.expireDate).format('DD/MM/YYYY')}</td>
                                          </tr>
                                        </tbody>
                                      </table>
                                      <div className='customerDetails1'>
                                        <div style={{ width: '100%', position: 'relative', padding: '20px' }}>
                                          {
                                            images !== null ?
                                              (
                                                <div>
                                                  <section>
                                                    <DeleteTooltip title="Delete-Image">
                                                      <span>                  <IconButton onClick={handleDeleteImage}>
                                                        <DeleteIcon style={{ cursor: 'pointer', color: 'red' }} />
                                                      </IconButton>
                                                      </span>
                                                    </DeleteTooltip>
                                                  </section>
                                                  <section>
                                                    <img src={normalizeImageSrc(imagesURL)} alt={images.fileName} />
                                                  </section>
                                                </div>
                                              ) : (
                                                <div>
                                                  {uploadedImage ?
                                                    <>
                                                      <div style={{ width: '100%', display: 'flex', justifyContent: 'space-around' }}>
                                                        <img width={400} height={200} src={normalizeImageSrc(uploadedImage)} />
                                                        <BlackTooltip title="Clear" placement='left' style={{ position: 'absolute' }}>
                                                          <IconButton onClick={handleShowInput} style={{ position: 'relative', float: 'right' }}>
                                                            <RemoveCircleOutline style={{ color: '#202a5a' }} />
                                                          </IconButton>
                                                        </BlackTooltip>
                                                      </div>
                                                      <br />
                                                      <button type='submit' className='btnCustomer6' style={{ marginLeft: '14%', width: '60%' }} onClick={handleImageSubmit}>Upload</button>
                                                    </>

                                                    : <input onChange={handleBase64} type='file' style={{ marginLeft: '14%', width: '60%' }} />
                                                  }
                                                </div>
                                              )
                                          }
                                        </div>
                                      </div>
                                    </CardContent>
                                  </Card>
                                </TabPanel>
                                <TabPanel value="5" sx={{ height: 'calc(100vh - 230px)', overflow: 'hidden', overflowY: 'auto' }}>
                                  {/* Rule 231: Assigned Projects (P-*) linked via project.assignedTechnicians */}
                                  <Box sx={{ mb: 2.5 }}>
                                    <Typography variant="subtitle1" sx={{ fontWeight: 700, color: '#202a5a', mb: 1 }}>
                                      Assigned Projects ({assignedProjects.length})
                                    </Typography>
                                    <TableContainer component={Paper}>
                                      <Table size="small" aria-label="assigned projects table">
                                        <TableHead>
                                          <TableRow sx={{ backgroundColor: '#f8fafc' }}>
                                            <TableCell sx={{ fontWeight: 700 }}>Project #</TableCell>
                                            <TableCell sx={{ fontWeight: 700 }}>Project Name</TableCell>
                                            <TableCell sx={{ fontWeight: 700 }}>Customer</TableCell>
                                            <TableCell sx={{ fontWeight: 700 }} align="center">Status</TableCell>
                                            <TableCell sx={{ fontWeight: 700 }} align="center">Visit Date</TableCell>
                                            <TableCell sx={{ fontWeight: 700 }} align="center">Start Date</TableCell>
                                          </TableRow>
                                        </TableHead>
                                        <TableBody>
                                          {assignedProjects.length === 0 ? (
                                            <TableRow>
                                              <TableCell colSpan={6} align="center" sx={{ color: '#64748b', py: 2 }}>
                                                No projects currently assigned to this technician.
                                              </TableCell>
                                            </TableRow>
                                          ) : (
                                            assignedProjects.map((proj) => {
                                              const projCode = proj.projectNumber != null
                                                ? `P-${String(proj.projectNumber).padStart(6, '0')}`
                                                : 'P-';
                                              const custLabel = typeof proj.customerName === 'string'
                                                ? proj.customerName
                                                : (proj.customerName?.customerName || proj.customerName?.Customer || proj.customerName?.name || '-');
                                              const stUpper = String(proj.status || '').trim().toUpperCase();
                                              const stColor = stUpper === 'COMPLETED'
                                                ? '#15803d'
                                                : (stUpper === 'ON-GOING' || stUpper === 'ONGOING')
                                                  ? '#1d4ed8'
                                                  : stUpper === 'STOPPED'
                                                    ? '#b91c1c'
                                                    : '#b45309';
                                              return (
                                                <TableRow key={proj._id} hover>
                                                  <TableCell>
                                                    <NavLink
                                                      to={`/ProjectInfo/${proj._id}`}
                                                      style={{ color: '#30368a', fontWeight: 700, textDecoration: 'none' }}
                                                    >
                                                      {projCode}
                                                    </NavLink>
                                                  </TableCell>
                                                  <TableCell>{proj.projectName || '-'}</TableCell>
                                                  <TableCell>{custLabel}</TableCell>
                                                  <TableCell align="center">
                                                    <span style={{ fontWeight: 700, color: stColor }}>
                                                      {proj.status || 'Pending'}
                                                    </span>
                                                  </TableCell>
                                                  <TableCell align="center">
                                                    {proj.visitDate ? dayjs(proj.visitDate).format('DD/MM/YYYY') : '-'}
                                                  </TableCell>
                                                  <TableCell align="center">
                                                    {proj.startDate ? dayjs(proj.startDate).format('DD/MM/YYYY') : '-'}
                                                  </TableCell>
                                                </TableRow>
                                              );
                                            })
                                          )}
                                        </TableBody>
                                      </Table>
                                    </TableContainer>
                                  </Box>

                                  <Typography variant="subtitle1" sx={{ fontWeight: 700, color: '#202a5a', mb: 1 }}>
                                    Planning &amp; Work Days
                                  </Typography>
                                  <TableContainer>
                                    <TableContainer component={Paper}>
                                      <Table aria-label="collapsible table">
                                        <TableHead>
                                          <TableRow>
                                            <TableCell />
                                            <TableCell>#</TableCell>
                                            <TableCell align="center">Project Name</TableCell>
                                            <TableCell align="center">Day Work</TableCell>
                                            <TableCell align="center">Pay Day</TableCell>
                                            <TableCell align="right">Total Pay</TableCell>
                                          </TableRow>
                                        </TableHead>
                                        <TableBody>
                                          {
                                            planingArray?.map((row, i) => (
                                              <Row2 key={row.id} row={row} index={i} />
                                            ))}
                                        </TableBody>
                                      </Table>
                                    </TableContainer>
                                  </TableContainer>
                                </TabPanel>
                                <TabPanel value="3" sx={{ height: 'calc(100vh - 230px)', overflow: 'hidden', overflowY: 'auto' }}>
                                  {isDualEmp && (
                                    <Box sx={{ display: 'flex', gap: 2, mb: 2, flexWrap: 'wrap' }}>
                                      <Paper sx={{ p: 1.5, bgcolor: '#eff6ff', borderLeft: '4px solid #1e3a8a', minWidth: 190 }}>
                                        <Typography variant="caption" color="textSecondary">Total Payroll Paid (FC)</Typography>
                                        <Typography variant="subtitle1" fontWeight="bold" sx={{ color: '#1e3a8a' }}>
                                          FC {parseFloat(totalPayrollPaidFC || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                                        </Typography>
                                      </Paper>
                                      <Paper sx={{ p: 1.5, bgcolor: '#f0fdf4', borderLeft: '4px solid #15803d', minWidth: 190 }}>
                                        <Typography variant="caption" color="textSecondary">Total Payroll Paid ($)</Typography>
                                        <Typography variant="subtitle1" fontWeight="bold" sx={{ color: '#15803d' }}>
                                          ${parseFloat(totalPayrollPaidUSD || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                                        </Typography>
                                      </Paper>
                                    </Box>
                                  )}
                                  <TableContainer>
                                    <TableContainer component={Paper}>
                                      <Table aria-label="collapsible table">
                                        <TableHead>
                                          <TableRow>
                                            <TableCell />
                                            <TableCell>Month</TableCell>
                                            <TableCell align="right">Day Work</TableCell>
                                            <TableCell align="right">Total Paid</TableCell>
                                          </TableRow>
                                        </TableHead>
                                        <TableBody>
                                          {payRoll?.map((row) => (
                                            <Row key={row._id} row={row} />
                                          ))}
                                        </TableBody>
                                      </Table>
                                    </TableContainer>
                                  </TableContainer>
                                </TabPanel>
                                <TabPanel value="4" sx={{ height: 'calc(100vh - 230px)', overflow: 'hidden', overflowY: 'auto' }}>
                                  <div style={{ marginBottom: '5px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0px' }}>
                                    <LocalizationProvider dateAdapter={AdapterDayjs}>
                                      <DemoContainer components={['DatePicker', 'DatePicker']}>
                                        <DatePicker
                                          required
                                          name='startDate'
                                          value={dayjs(startDate)}
                                          onChange={(date) => setStartDate(date)}
                                          format='MMMM/YYYY'
                                          label={'"month" "&" "year"'} views={['month', 'year']}
                                        />
                                      </DemoContainer>
                                    </LocalizationProvider>
                                  </div>
                                  <Box sx={{ padding: '20px' }}>
                                    <div style={{ padding: '20px' }}>
                                      <PrintHeader branchId={typeof row !== "undefined" ? row?.branchId : typeof data !== "undefined" ? data?.branchId : ""} />
                                      <hr /><p className='invoicehr'></p>
                                      <article>
                                        <section style={{ display: 'flex', justifyContent: 'space-between', marginTop: '25px' }}>
                                          <address style={{ position: 'relative', lineHeight: 1.35, width: '60%' }}>
                                            <p style={{}}>
                                              <br />
                                              <span style={{ fontWeight: 'bold', fontSize: '13px' }}>
                                                {(row.employeeName || "").toUpperCase()}
                                              </span>
                                              <br />
                                            </p>
                                          </address>
                                          <table className="firstTable" style={{ position: 'relative', fontSize: '70%', left: '83px', marginBottom: '10px', pageBreakInside: 'auto' }}>
                                            <thead>
                                              <tr>
                                                <th colSpan={2} style={{ backgroundColor: 'white', borderBottom: '1px solid black', textAlign: 'left' }}>Statement of Accounts</th>
                                              </tr>
                                            </thead>
                                            <tbody>
                                              <tr>
                                                <td colSpan={2} style={{ backgroundColor: 'white', borderBottom: '1px solid black', textAlign: 'right' }}>
                                                  <span>
                                                    For {dayjs(startDate).format('MMMM/YYYY')}
                                                  </span>
                                                </td>
                                              </tr>
                                            </tbody>
                                            <tbody>
                                              <tr>
                                                <td colSpan={2} style={{ backgroundColor: '#e8f7fe', border: 'none', textAlign: 'left' }}>
                                                  {isDualEmp ? 'Account Summary — Dual-Currency (FC & USD)' : 'Account Summary'}
                                                </td>
                                              </tr>
                                              {isDualEmp ? (
                                                <>
                                                  <tr>
                                                    <td style={{ backgroundColor: 'white', border: 'none', textAlign: 'left', fontWeight: 'bold', color: '#1e3a8a' }}><span>TOTAL FC</span></td>
                                                    <td style={{ textAlign: 'right', width: '200px', fontWeight: 'bold', color: '#1e3a8a' }}>{`FC ${parseFloat(totalGFC || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`}</td>
                                                  </tr>
                                                  <tr>
                                                    <td style={{ backgroundColor: 'white', border: 'none', textAlign: 'left', fontWeight: 'bold', color: '#15803d' }}><span>TOTAL $</span></td>
                                                    <td style={{ textAlign: 'right', width: '200px', fontWeight: 'bold', color: '#15803d' }}>{`$${parseFloat(totalGUSD || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`}</td>
                                                  </tr>
                                                </>
                                              ) : (
                                                <tr>
                                                  <td style={{ backgroundColor: 'white', border: 'none', textAlign: 'left' }}><span >Total Cost</span></td>
                                                  <td style={{ textAlign: 'left', width: '200px' }}>{`FC ${parseFloat(totalGFC || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}` + ` ($${parseFloat(totalGUSD || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')})`}</td>
                                                </tr>
                                              )}
                                            </tbody>
                                          </table>
                                        </section>
                                        <table className="secondTable" style={{ fontSize: '70%', marginBottom: '5px', border: '1px solid #DDD', maxHeight: '400px', overflow: 'auto', pageBreakInside: 'auto' }}>
                                          <thead>
                                            {isDualEmp ? (
                                              <tr>
                                                <th style={{ width: '100px', borderBottom: '1px solid #DDD', backgroundColor: '#e8f7fe' }}>Date</th>
                                                <th style={{ width: '110px', borderBottom: '1px solid #DDD', backgroundColor: '#e8f7fe' }} align="left">Transaction</th>
                                                <th style={{ width: '280px', borderBottom: '1px solid #DDD', backgroundColor: '#e8f7fe' }} align="left">Details</th>
                                                <th style={{ width: '130px', borderBottom: '1px solid #DDD', backgroundColor: '#e8f7fe', textAlign: 'right' }}>Amount (FC)</th>
                                                <th style={{ width: '120px', borderBottom: '1px solid #DDD', backgroundColor: '#e8f7fe', textAlign: 'right' }}>Amount ($)</th>
                                                <th style={{ width: '130px', borderBottom: '1px solid #DDD', backgroundColor: '#e8f7fe', textAlign: 'right' }}>Balance (FC)</th>
                                                <th style={{ width: '120px', borderBottom: '1px solid #DDD', backgroundColor: '#e8f7fe', textAlign: 'right' }}>Balance ($)</th>
                                              </tr>
                                            ) : (
                                              <tr>
                                                <th style={{ width: '100px', borderBottom: '1px solid #DDD', backgroundColor: '#e8f7fe' }}>Date</th>
                                                <th style={{ width: '150px', borderBottom: '1px solid #DDD', backgroundColor: '#e8f7fe' }} align="left">Transaction</th>
                                                <th style={{ width: '300px', borderBottom: '1px solid #DDD', backgroundColor: '#e8f7fe' }} align="left">Details</th>
                                                <th style={{ width: '150px', borderBottom: '1px solid #DDD', backgroundColor: '#e8f7fe' }} align="left">Payments</th>
                                                <th style={{ width: '150px', borderBottom: '1px solid #DDD', backgroundColor: '#e8f7fe' }} align="left">Amount</th>
                                                <th style={{ width: '150px', borderBottom: '1px solid #DDD', backgroundColor: '#e8f7fe' }} align="left">Total</th>
                                              </tr>
                                            )}
                                          </thead>

                                          <tbody>
                                            {monthRow}
                                            {isDualEmp ? (
                                              <tr style={{ fontWeight: 'bold', backgroundColor: '#f8fafc' }}>
                                                <td colSpan={3} style={{ textAlign: 'right' }}>TOTAL BALANCE</td>
                                                <td style={{ textAlign: 'right', color: '#1e3a8a' }}>{`FC ${(totalFC || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`}</td>
                                                <td style={{ textAlign: 'right', color: '#15803d' }}>{`$${(totalUSD || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`}</td>
                                                <td style={{ textAlign: 'right', color: '#1e3a8a' }}>{`FC ${(totalFC || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`}</td>
                                                <td style={{ textAlign: 'right', color: '#15803d' }}>{`$${(totalUSD || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`}</td>
                                              </tr>
                                            ) : (
                                              <tr>
                                                <td colSpan={3}></td>
                                                <td >Total Cost</td>
                                                <td colSpan={2}>{`FC ${totalFC?.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}` + ` ($${totalUSD?.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')})`}</td>
                                              </tr>
                                            )}
                                          </tbody>
                                        </table>
                                      </article>
                                      <div className='footerinvoice'>
                                        <p style={{ display: 'flex', gap: '5px', alignItems: 'center' }}>
                                          <span><Email /></span>
                                          <span>Contact@GlobalGate.Sarl</span>
                                        </p>
                                        <p style={{ display: 'flex', gap: '5px', alignItems: 'center' }}>
                                          <span><Phone /></span>
                                          <span>+243 827 722 222</span>
                                        </p>
                                        <p style={{ display: 'flex', gap: '5px', alignItems: 'center' }}>
                                          <span><WebIcon /></span>
                                          <span>www.GlobalGate.sarl</span>
                                        </p>
                                      </div>
                                    </div>
                                  </Box>
                                </TabPanel>
                                <TabPanel value="6" sx={{ height: 'calc(100vh - 230px)', overflow: 'hidden', overflowY: 'auto' }}>
                                  <Card>
                                    <CardContent>
                                      <section style={{ position: 'relative', float: 'right', padding: '10px' }}>
                                        <TextField
                                          label='search'
                                          id='search2'
                                          value={search3}
                                          variant="standard"
                                          onChange={handleSearch3}
                                        />
                                      </section>
                                      <table className="secondTable" style={{ fontSize: '80%', marginBottom: '5px', border: '1px solid #DDD' }}>
                                        <thead>
                                          <tr>
                                            <th style={{ padding: '10px', border: '1px solid #DDD', backgroundColor: '#e8f7fe' }}>#</th>
                                            <th style={{ padding: '10px', border: '1px solid #DDD', backgroundColor: '#e8f7fe' }}>Date</th>
                                            <th style={{ padding: '10px', border: '1px solid #DDD', backgroundColor: '#e8f7fe' }}>reason</th>
                                            <th style={{ padding: '10px', border: '1px solid #DDD', backgroundColor: '#e8f7fe' }}>Item Description</th>
                                            <th style={{ padding: '10px', border: '1px solid #DDD', backgroundColor: '#e8f7fe' }}> Qty</th>
                                          </tr>
                                        </thead>
                                        <tbody>
                                          {
                                            newArray3.map((row) => (
                                              <tr key={row._id}>
                                                <td style={{ textAlign: 'left', width: '60px' }}>{row.outNumber}</td>
                                                <td style={{ textAlign: 'left', width: '30px', borderLeft: '1px solid #DDD' }}>{dayjs(row.itemOutDate).format('DD/MM/YYYY')}</td>
                                                <td style={{ textAlign: 'left', width: '100px', borderLeft: '1px solid #DDD' }}>{row.reason}</td>
                                                <td style={{ textAlign: 'left', width: '200px', borderLeft: '1px solid #DDD' }}> {row.itemsQtyArray?.map((Item, i) => (
                                                  <p key={i}>
                                                    <span>{Item.itemName.itemName}</span>
                                                  </p>
                                                ))} </td>
                                                <td style={{ textAlign: 'left', width: '40px', borderLeft: '1px solid #DDD' }}>
                                                  {row.itemsQtyArray?.map((Item, i) => (
                                                    <p key={i}>
                                                      <span>{Item.newItemOut}</span>
                                                    </p>
                                                  ))}
                                                </td>
                                              </tr>
                                            ))
                                          }
                                        </tbody>
                                      </table>
                                    </CardContent>
                                  </Card>
                                </TabPanel>
                                <TabPanel value="7" sx={{ height: 'calc(100vh - 230px)', overflow: 'hidden', overflowY: 'auto' }}>
                                  <Card>
                                    <CardContent>
                                      <Box sx={{ display: 'flex', gap: 2, mb: 2, flexWrap: 'wrap' }}>
                                        <Paper sx={{ p: 1.5, bgcolor: '#e8f5e9', borderLeft: '4px solid #2e7d32', minWidth: 160 }}>
                                          <Typography variant="caption" color="textSecondary">Total Factory Earned</Typography>
                                          <Typography variant="subtitle1" fontWeight="bold" color="success.main">
                                            FC {Math.round(factorySummary.earned || 0).toLocaleString()}
                                          </Typography>
                                        </Paper>
                                        <Paper sx={{ p: 1.5, bgcolor: '#ffebee', borderLeft: '4px solid #c62828', minWidth: 160 }}>
                                          <Typography variant="caption" color="textSecondary">Total Damage Penalties</Typography>
                                          <Typography variant="subtitle1" fontWeight="bold" color="error.main">
                                            FC {Math.round(factorySummary.damageDeduction || 0).toLocaleString()}
                                          </Typography>
                                        </Paper>
                                        <Paper sx={{ p: 1.5, bgcolor: '#e3f2fd', borderLeft: '4px solid #1565c0', minWidth: 160 }}>
                                          <Typography variant="caption" color="textSecondary">Net Factory Labor</Typography>
                                          <Typography variant="subtitle1" fontWeight="bold" color="primary.main">
                                            FC {Math.round((factorySummary.earned || 0) - (factorySummary.damageDeduction || 0)).toLocaleString()}
                                          </Typography>
                                        </Paper>
                                      </Box>
                                      {factorySummary.runs.length === 0 ? (
                                        <Typography variant="body2" color="textSecondary">No Block Factory production or mixer runs found for this employee.</Typography>
                                      ) : (
                                        <table className="secondTable" style={{ fontSize: '82%', marginBottom: '12px', border: '1px solid #DDD', width: '100%' }}>
                                          <thead>
                                            <tr>
                                              <th style={{ padding: '8px', border: '1px solid #DDD', backgroundColor: '#e8f7fe' }}>Date</th>
                                              <th style={{ padding: '8px', border: '1px solid #DDD', backgroundColor: '#e8f7fe' }}>Machine / Role</th>
                                              <th style={{ padding: '8px', border: '1px solid #DDD', backgroundColor: '#e8f7fe' }}>Block Type</th>
                                              <th style={{ padding: '8px', border: '1px solid #DDD', backgroundColor: '#e8f7fe' }}>Sacks</th>
                                              <th style={{ padding: '8px', border: '1px solid #DDD', backgroundColor: '#e8f7fe', textAlign: 'right' }}>Earned (FC)</th>
                                            </tr>
                                          </thead>
                                          <tbody>
                                            {[...factorySummary.runs]
                                              .sort((a, b) => parseFactoryDate(b.date).valueOf() - parseFactoryDate(a.date).valueOf())
                                              .map((r, idx) => (
                                                <tr key={idx}>
                                                  <td style={{ padding: '6px', borderBottom: '1px solid #EEE' }}>{parseFactoryDate(r.date).format('DD/MM/YYYY')}</td>
                                                  <td style={{ padding: '6px', borderBottom: '1px solid #EEE' }}>{r.isMixer ? r.machineNo : `M${r.machineNo}`}{r.isHalfDay ? ' (1/2 Day)' : ''}</td>
                                                  <td style={{ padding: '6px', borderBottom: '1px solid #EEE' }}>{r.blockType}</td>
                                                  <td style={{ padding: '6px', borderBottom: '1px solid #EEE' }}>{r.sacksUsed || 0}</td>
                                                  <td style={{ padding: '6px', borderBottom: '1px solid #EEE', textAlign: 'right', fontWeight: 700, color: '#2e7d32' }}>
                                                    +{Math.round(r.share || 0).toLocaleString()} FC
                                                  </td>
                                                </tr>
                                              ))}
                                          </tbody>
                                        </table>
                                      )}
                                      {factorySummary.damages.length > 0 && (
                                        <>
                                          <Typography variant="subtitle2" fontWeight="bold" color="error.main" sx={{ mt: 2, mb: 1 }}>
                                            Damage Penalties ({factorySummary.damages.length})
                                          </Typography>
                                          <table className="secondTable" style={{ fontSize: '82%', border: '1px solid #DDD', width: '100%' }}>
                                            <thead>
                                              <tr>
                                                <th style={{ padding: '8px', border: '1px solid #DDD', backgroundColor: '#ffebee' }}>Date</th>
                                                <th style={{ padding: '8px', border: '1px solid #DDD', backgroundColor: '#ffebee' }}>Machine</th>
                                                <th style={{ padding: '8px', border: '1px solid #DDD', backgroundColor: '#ffebee' }}>Block Type</th>
                                                <th style={{ padding: '8px', border: '1px solid #DDD', backgroundColor: '#ffebee' }}>Damaged Blocks</th>
                                                <th style={{ padding: '8px', border: '1px solid #DDD', backgroundColor: '#ffebee', textAlign: 'right' }}>Worker Share (FC)</th>
                                              </tr>
                                            </thead>
                                            <tbody>
                                              {factorySummary.damages.map((d, idx) => (
                                                <tr key={idx}>
                                                  <td style={{ padding: '6px', borderBottom: '1px solid #EEE' }}>{parseFactoryDate(d.productionDate || d.date).format('DD/MM/YYYY')}</td>
                                                  <td style={{ padding: '6px', borderBottom: '1px solid #EEE' }}>M{d.machineNo}</td>
                                                  <td style={{ padding: '6px', borderBottom: '1px solid #EEE' }}>{d.blockType}</td>
                                                  <td style={{ padding: '6px', borderBottom: '1px solid #EEE' }}>{d.damagedBlocks}</td>
                                                  <td style={{ padding: '6px', borderBottom: '1px solid #EEE', textAlign: 'right', fontWeight: 700, color: '#c62828' }}>
                                                    -{Math.round(d.share || 0).toLocaleString()} FC
                                                  </td>
                                                </tr>
                                              ))}
                                            </tbody>
                                          </table>
                                        </>
                                      )}
                                    </CardContent>
                                  </Card>
                                </TabPanel>
                              </TabContext>
                            </Box>
                          </div>
                        ))}

                      </div>
                    </Grid>
                    {show1 === 2 ?
                      <Grid item xs={3}>
                        <div className='itemInfoContainer'>
                          <div style={{ padding: '10px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
                              <p>COMMENTS</p>
                              <ViewTooltip title="Close" placement='left'>
                                <IconButton onClick={() => handleShow1(1)} style={{ position: 'relative', float: 'right' }}>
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
                    {show1 === 3 ?
                      <Grid item xs={3}>
                        <div className='itemInfoContainer'>
                          <div style={{ padding: '20px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
                              <p>HISTORY</p>
                              <ViewTooltip title="Close" placement='bottom'>
                                <IconButton onClick={() => handleShow1(1)} style={{ position: 'relative', float: 'right' }}>
                                  <Close style={{ color: '#202a5a' }} />
                                </IconButton>
                              </ViewTooltip>
                            </div>
                            <br />

                          </div>
                          <div style={{ height: '518px', overflow: 'hidden', overflowY: 'scroll', width: '100%' }}>
                            <div style={{ padding: '10px' }}>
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
                  </Grid>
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
        open={loadingOpenModalPicture}
        onClose={handleClosePicture}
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
              <h2> Image Saved successfully</h2>
              <div style={{ display: 'flex', gap: '60px', justifyContent: 'center' }}>
                <button onClick={handleClosePicture} className='btnCustomer'>
                  Close
                </button>
              </div>
            </div>
          )}
        </Box>
      </Modal>
      <Modal disableEnforceFocus disableRestoreFocus
        open={loadingOpenModalDelete}
        onClose={handleClosePicture}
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
              <h2> Image Deleted successfully</h2>
              <div style={{ display: 'flex', gap: '60px', justifyContent: 'center' }}>
                <button onClick={handleClosePicture} className='btnCustomer'>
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
    </div>
  )
}

export default EmployeeViewAdminAll
