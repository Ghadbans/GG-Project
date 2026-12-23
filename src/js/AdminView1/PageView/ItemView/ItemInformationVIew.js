import React, { useEffect, useState } from 'react'
import { normalizeImageSrc } from '../../../utils/imageSrcUtils';
import '../Chartview.css'
import { MenuItem, Grid, IconButton, Paper, TextField, FormControl, InputLabel, Select, Typography, styled, FormLabel, RadioGroup, FormControlLabel, Radio, Input, OutlinedInput, InputAdornment, Modal, Backdrop, Fade, Box, Autocomplete, Button, Menu, Divider, Tab, Card, CardContent, Table, TableBody, TableHead, TableCell, TableRow, TableContainer } from '@mui/material'
import Tooltip, { tooltipClasses } from '@mui/material/Tooltip';
import Toolbar from '@mui/material/Toolbar';
import axios from 'axios';
import { cachedGet } from '../../../utils/apiCache';
import { ENDPOINT_URL } from '../../../apiConfig';
import { normalizeImageDataUrl, getPurchaseReasonDisplay } from '../../../utils/formatUtils';
import { useNavigate, useParams, useOutletContext } from 'react-router-dom';
import { NavLink } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { selectCurrentUser } from '../../../features/auth/authSlice';
import Loader from '../../../component/Loader';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CancelIcon from '@mui/icons-material/Cancel';
import dayjs from 'dayjs';
import Close from '@mui/icons-material/Close';
import KeyboardArrowDown from '@mui/icons-material/KeyboardArrowDown';
import { TabContext, TabList, TabPanel } from '@mui/lab';
import { PieChart, pieArcLabelClasses } from '@mui/x-charts/PieChart';
import { useDrawingArea } from '@mui/x-charts/hooks';
import { FileCopy } from '@mui/icons-material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import SwapHorizIcon from '@mui/icons-material/SwapHoriz';
import { toast } from 'react-toastify';
import { DatePicker, LocalizationProvider } from '@mui/x-date-pickers';
import VisibilityIcon from '@mui/icons-material/Visibility';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';
import RemoveCircleOutline from '@mui/icons-material/RemoveCircleOutline';
import { DemoContainer } from '@mui/x-date-pickers/internals/demo';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';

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

function ItemInformationVIew() {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const user = useSelector(selectCurrentUser);

  const [grantAccess, setGrantAccess] = useState([]);
  const [costVisibility, setCostVisibility] = useState(false);
  useEffect(() => {
    const fetchNumber = async () => {
      try {
        const res = await cachedGet(`${ENDPOINT_URL}/grantAccess`);
        const userGrant = res.data?.data?.find(
          (row) => row.userID === user?.data?.id || (row.employeeName || '').trim().toLowerCase() === (user?.data?.userName || '').trim().toLowerCase()
        );
        if (userGrant) {
          setGrantAccess(userGrant.modules || []);
          setCostVisibility(userGrant.costVisibility === true);
        }
      } catch (error) {
        console.error('Error fetching data:', error);
      }
    }
    fetchNumber()
  }, [user])
  const isOwner = user?.data?.userName === 'GG' || user?.data?.role === 'CEO';
  const canViewCosts = isOwner || costVisibility;
  const ItemInfoU = grantAccess.filter((row) => row.moduleName === "Item" && row.access.editM === true);
  const canEditItem = isOwner || ItemInfoU.length > 0;


  const [itemPurchase, setItemPurchase] = useState([]);
  const [itemOut, setItemOut] = useState([]);
  const [posOut, setPosOut] = useState([]);
  const [itemReturn, setItemReturn] = useState([]);
  const [projectsList, setProjectsList] = useState([]);
  const [loadingData, setLoadingData] = useState(true);
  const [month, setMonth] = useState('');
  const [selectOptions, setSelectOptions] = useState('');
  const [startDate, setStartDate] = useState(() => {
    const date = new Date()
    return date
  });
  const [fromDate, setFromDate] = useState(() => {
    const date = new Date()
    return date
  });
  const [endDate, setEndDate] = useState(() => {
    const date = new Date()
    return date
  });
  const [filteredData, setFilteredData] = useState([]);

  useEffect(() => {
    const headers = [];
    const currentDate = new Date(fromDate);
    while (currentDate <= endDate) {
      headers.push(currentDate.toDateString());
      currentDate.setDate(currentDate.getDate() + 1);
    }
    setFilteredData(headers)
  }, [fromDate, endDate])
  const handleChangeSelected = (e) => {
    setSelectOptions(e.target.value)
  }
  const [loadingData2, setLoadingData2] = useState(false);
  const [itemTransfers, setItemTransfers] = useState([]);
  const [availableBranches, setAvailableBranches] = useState([]);
  const [openTransferModal, setOpenTransferModal] = useState(false);
  const [transferToBranch, setTransferToBranch] = useState('');
  const [transferQuantity, setTransferQuantity] = useState('');
  const [transferReason, setTransferReason] = useState('');
  const [transferLoading, setTransferLoading] = useState(false);
  const [searchTransfer, setSearchTransfer] = useState('');
  const [debouncedSearchTransfer, setDebouncedSearchTransfer] = useState('');
  const [totalTransferOut, setTotalTransferOut] = useState(0);
  const [totalTransferIn, setTotalTransferIn] = useState(0);

  useEffect(() => {
    const handler = setTimeout(() => setDebouncedSearchTransfer(searchTransfer), 300);
    return () => clearTimeout(handler);
  }, [searchTransfer]);

  const safeId = id && String(id).trim() !== 'null' && String(id).trim() !== 'undefined' ? String(id).trim() : '';

  const handleFetch = async () => {
    if (!safeId) {
      setLoadingData2(true);
      return;
    }
    try {
      // Run all fetches in parallel with server-side itemId filter — massively faster
      const selectedBranch = localStorage.getItem('selectedBranch') || 'HQ';
      const [resItemOut, resItemPurchase, resPosOut, resIReturn, resProj, resTransfers, resCompany] = await Promise.all([
        axios.get(`${ENDPOINT_URL}/itemOut?itemId=${safeId}`),
        axios.get(`${ENDPOINT_URL}/itemPurchase?itemId=${safeId}`),
        axios.get(`${ENDPOINT_URL}/pos?itemId=${safeId}`),
        axios.get(`${ENDPOINT_URL}/itemReturn?itemId=${safeId}`),
        axios.get(`${ENDPOINT_URL}/projects?summary=true`),
        axios.get(`${ENDPOINT_URL}/itemTransferHistory?itemId=${safeId}&branchId=${selectedBranch}`),
        axios.get(`${ENDPOINT_URL}/companyProfile`)
      ]);

      // itemOut — server filtered documents, but we still need to filter the inner array to hide other items in the same transaction
      const rawItemOut = Array.isArray(resItemOut?.data?.data) ? resItemOut.data.data : [];
      const formatDate1 = rawItemOut.map((row) => ({
        ...row,
        itemsQtyArray: (Array.isArray(row?.itemsQtyArray) ? row.itemsQtyArray : []).filter(
          (Item) => (Item?.itemName?._id === safeId || Item?.itemName === safeId) && parseFloat(Item?.newItemOut) > 0
        )
      })).filter(row => row.itemsQtyArray.length > 0);
      setItemOut(formatDate1.sort((a, b) => (b.outNumber || 0) - (a.outNumber || 0)));

      // itemPurchase
      const rawItemPurchase = Array.isArray(resItemPurchase?.data?.data) ? resItemPurchase.data.data : [];
      const formatDate = rawItemPurchase.map(row => ({
        ...row,
        items: (Array.isArray(row?.items) ? row.items : []).filter(
          (Item) => (Item?.itemName?._id === safeId || Item?.itemName === safeId)
        )
      })).filter(row => row.items.length > 0);
      setItemPurchase(formatDate.sort((a, b) => (b.itemPurchaseNumber || 0) - (a.itemPurchaseNumber || 0)));

      // POS out
      const rawPosOut = Array.isArray(resPosOut?.data?.data) ? resPosOut.data.data : [];
      const formatDate3 = rawPosOut.map((row) => ({
        ...row,
        items: (Array.isArray(row?.items) ? row.items : []).filter(
          (Item) => (Item?.itemName?._id === safeId || Item?.itemName === safeId) && parseFloat(Item?.itemQty) >= 0
        )
      })).filter(row => row.items.length > 0);
      setPosOut(formatDate3.reverse());

      // itemReturn - Include standard returns PLUS Shop POS refunds
      const rawReturns = Array.isArray(resIReturn?.data?.data) ? resIReturn.data.data : [];
      const standardReturns = rawReturns.map((row) => ({
        ...row,
        itemsQtyArray: (Array.isArray(row?.itemsQtyArray) ? row.itemsQtyArray : []).filter(
          (Item) => (Item?.itemName?._id === safeId || Item?.itemName === safeId) && parseFloat(Item?.newItemOut) > 0
        )
      })).filter(row => row.itemsQtyArray.length > 0);

      const posRefundReturns = [];
      rawPosOut.forEach(pos => {
        (Array.isArray(pos?.items) ? pos.items : []).forEach(it => {
          const itemId = it?.itemName?._id || it?.itemName;
          const refQty = parseFloat(it?.refundedQty) || 0;
          if (itemId === safeId && refQty > 0) {
            posRefundReturns.push({
              _id: `${pos._id}_refund_${it._id || it.idRow || '0'}`,
              outNumber: 'S-' + String(pos.factureNumber || '').padStart(6, '0'),
              itemOutDate: pos.invoiceDate || pos.time,
              reason: 'Shop Refund',
              reference: {
                referenceName: pos.customerName?.customerName || 'Walk-in Customer'
              },
              itemsQtyArray: [{
                itemName: it.itemName,
                newItemOut: refQty
              }]
            });
          }
        });
      });

      setItemReturn([...standardReturns, ...posRefundReturns]);
      setProjectsList(Array.isArray(resProj?.data?.data) ? resProj.data.data : []);

      // Transfers
      const transfers = resTransfers.data?.data || [];
      setItemTransfers(transfers);
      let tOut = 0;
      let tIn = 0;
      transfers.forEach(t => {
        const qty = parseFloat(t.quantity) || 0;
        if (t.fromBranchId === selectedBranch) {
          tOut += qty;
        } else if (t.toBranchId === selectedBranch) {
          tIn += qty;
        } else if (String(t.itemId?._id || t.itemId) === String(id)) {
          tOut += qty;
        } else if (String(t.toItemId?._id || t.toItemId) === String(id)) {
          tIn += qty;
        }
      });
      setTotalTransferOut(tOut);
      setTotalTransferIn(tIn);

      // Company profile branches
      const profile = resCompany.data?.data?.[0] || {};
      let allBranches = [{ branchId: 'HQ', branchName: 'HeadQuarters' }];
      if (profile.branches && profile.branches.length > 0) {
        allBranches = profile.branches;
      }
      setAvailableBranches(allBranches);

      setLoadingData2(true);
    } catch (error) {
      console.error('Error fetching data:', error);
      setLoadingData2(true);
    }
  };

  useEffect(() => {
    handleFetch();
  }, [id])
  const [stock, setStock] = useState(0)
  const [totalPurchase, settotalPurchase] = useState(0)
  const [totalGeneralOut, settotalGeneralOut2] = useState(0)
  const [completed, setCompleted] = useState(false)

  useEffect(() => {
    if (loadingData2) {
      const isSupRet = (r) => String(r?.reason || '').trim().toLowerCase() === 'supplier return';
      const totalPosOut = posOut?.reduce((acc, row) => { return acc + row.items.reduce((sum, Item) => sum + parseFloat(Item.itemQty), 0) }, 0)
      const totalOut = itemOut?.reduce((acc, row) => { return acc + row.itemsQtyArray.reduce((sum, Item) => sum + parseFloat(Item.newItemOut), 0) }, 0)
      const totalInwardReturn = itemReturn?.filter((r) => !isSupRet(r)).reduce((acc, row) => { return acc + row.itemsQtyArray.reduce((sum, Item) => sum + parseFloat(Item.newItemOut), 0) }, 0)
      const totalSupplierReturnOut = itemReturn?.filter((r) => isSupRet(r)).reduce((acc, row) => { return acc + row.itemsQtyArray.reduce((sum, Item) => sum + parseFloat(Item.newItemOut), 0) }, 0)
      const totalGeneralOut2 = (Number(totalPosOut) + Number(totalOut) + Number(totalSupplierReturnOut)) - Number(totalInwardReturn)
      const totalPurchase2 = itemPurchase?.reduce((acc, row) => { return acc + row.items.reduce((sum, Item) => sum + parseFloat(Item.itemQty), 0) }, 0)
      settotalPurchase(totalPurchase2)
      settotalGeneralOut2(totalGeneralOut2)
      const stock1 = parseFloat((totalPurchase2 + totalTransferIn) - (totalGeneralOut2 + totalTransferOut)).toFixed(2);
      setStock(Math.round((stock1) * 100) / 100)
      setCompleted(true)
    }
  }, [itemPurchase, posOut, itemOut, itemReturn, totalTransferIn, totalTransferOut, loadingData2])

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




  const fetchStock = async () => {
    const currentItem = item && item[0];
    const isSvc = String(currentItem?.typeItem || '').trim().toLowerCase() === 'services' || String(currentItem?.typeItem || '').trim().toLowerCase() === 'service';
    if (isSvc) return; // Rule 150: Services items are non-stock
    try {
      await axios.put(`${ENDPOINT_URL}/update-item/${id}`, {
        itemQuantity: stock
      });
      // Update local item state immediately so display refreshes without page reload
      SetItems(prev => prev.map(row =>
        row._id === id ? { ...row, itemQuantity: stock } : row
      ));
    } catch (error) {
      console.log(error);
    }
  }

  const [item, SetItems] = useState([]);
  const fetchItem = async () => {
    if (!safeId) {
      SetItems([]);
      setLoadingData(false);
      return;
    }
    try {
      // Fetch only this single item instead of downloading entire item collection
      const res = await axios.get(`${ENDPOINT_URL}/get-item/${safeId}`);
      SetItems(res.data?.data ? [res.data.data] : []);
      setLoadingData(false);
    } catch (error) {
      console.error('Error fetching data:', error);
      SetItems([]);
      setLoadingData(false);
    }
  };

  useEffect(() => {
    fetchItem();
  }, [safeId])

  const [reason, setReason] = useState("");
  const [Comments1, setComments] = useState([]);
  const [notification, setNotification] = useState([]);
  useEffect(() => {
    if (!safeId) return;
    const fetchComment = async () => {
      try {
        const res = await axios.get(`${ENDPOINT_URL}/comment`)
        const resp = (Array.isArray(res.data?.data) ? res.data.data : []).filter((row) => row?.CommentInfo?.idInfo === safeId)
        setComments(resp.reverse())
        const resNotification = await axios.get(`${ENDPOINT_URL}/notification?idInfo=${encodeURIComponent(safeId)}`)
        setNotification(Array.isArray(resNotification.data?.data) ? resNotification.data.data : [])
      } catch (error) {
        console.error('Error fetching data:', error);
      }
    }
    fetchComment()
  }, [safeId])

  const CommentInfo =
  {
    idInfo: id,
    person: user?.data?.userName || 'System',
    reason
  }

  {/** Loading Start */ }

  const [loading, setLoading] = useState(false);
  const [loadingOpenModal, setLoadingOpenModal] = useState(false);
  const [ErrorOpenModal, setErrorOpenModal] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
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
    setLoadingOpenModalPicture(false);
    window.location.reload();
  }
  const handleCloseDelete = () => {
    setLoadingOpenModalDelete(false);
    window.location.reload();
  }
  const handleError = (msg) => {
    setErrorMessage(typeof msg === 'string' ? msg : "Unknown Error");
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
  const [ItemName, setItemName] = useState(null);
  const [imagesURL, setImagesURL] = useState(null);
  const [loadingData1, setLoadingData1] = useState(true);
  useEffect(() => {
    let isMounted = true;
    const fetchEId = async () => {
      try {
        if (id) {
          const res = await axios.get(`${ENDPOINT_URL}/get-item/${id}`);
          if (!isMounted) return;
          setItemName(res.data?.data?.itemName || '');
          const item = res.data?.data;
          const url = normalizeImageDataUrl(item?.data, item?.contentType);
          setImagesURL(url);
        }
        if (isMounted) setLoadingData1(false);
      } catch (error) {
        console.error('Error fetching data:', error);
        if (isMounted) {
          setImagesURL(null);
          setLoadingData1(false);
        }
      }
    };
    fetchEId();
    return () => {
      isMounted = false;
    };
  }, [id]);
  const [images, setImages] = useState(null);
  const [images1, setImages1] = useState(null);
  const [imagesURL1, setImagesURL1] = useState('');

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
    formData.append('employeeName', id);
    try {
      await axios.put(`${ENDPOINT_URL}/upload-image-item/${id}`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      })
      handleOpenPicture();
    } catch (error) {
      handleError(error.response ? JSON.stringify(error.response.data) : error.message);
    }
  }
  const handleDeleteImage = async () => {
    try {
      console.log("Deleting image for item:", id);
      const res = await axios.put(`${ENDPOINT_URL}/update-item/${id}`, {
        data: null,
        contentType: null
      })
      console.log("Delete response:", res.data);
      setImagesURL(null)
      handleOpenDelete()
    } catch (error) {
      console.error("Delete error:", error);
      handleError(error.response ? JSON.stringify(error.response.data) : error.message)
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
        handleError(error.response ? JSON.stringify(error.response.data) : error.message);
      }
    }
  }
  const [value3, setValue3] = React.useState('1');
  useEffect(() => {
    const result = localStorage.getItem('TabItemView')
    if (result) {
      setValue3(result)
    }
  }, [])
  const handleChange3 = (event, newValue) => {
    const changeValue = newValue
    setValue3(changeValue);
    localStorage.setItem('TabItemView', changeValue)
  };


  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [search2, setSearch2] = useState('');
  const [debouncedSearch2, setDebouncedSearch2] = useState('');
  const [search3, setSearch3] = useState('');
  const [debouncedSearch3, setDebouncedSearch3] = useState('');

  useEffect(() => {
    const handler = setTimeout(() => setDebouncedSearch(search), 300);
    return () => clearTimeout(handler);
  }, [search]);

  useEffect(() => {
    const handler = setTimeout(() => setDebouncedSearch2(search2), 300);
    return () => clearTimeout(handler);
  }, [search2]);

  useEffect(() => {
    const handler = setTimeout(() => setDebouncedSearch3(search3), 300);
    return () => clearTimeout(handler);
  }, [search3]);

  useEffect(() => {
    const result = null; // localStorage.getItem('QuickFilterItemPurchaseItem-Summary')
    if (result) {
      setSearch(result)
    }
  }, [])

  const handleSearch = (e) => {
    const value = e.target.value
    setSearch(value)
//     localStorage.setItem('QuickFilterItemPurchaseItem-Summary', value)
  }
  const newArray = (debouncedSearch !== '' ? itemPurchase.filter((row) =>
    row.itemPurchaseNumber.toString().includes(debouncedSearch) ||
    (row.reason?.toString() || "").toLowerCase().includes(debouncedSearch.toLowerCase()) ||
    (row.description?.toString() || "").toLowerCase().includes(debouncedSearch.toLowerCase()) ||
    ((typeof row.projectName === 'object' ? (row.projectName?.projectName || row.projectName?.name || '') : (row.projectName || '')).toLowerCase().includes(debouncedSearch.toLowerCase())) ||
    (row.manufacturer?.toString() || "").toLowerCase().includes(debouncedSearch.toLowerCase()) ||
    (row.manufacturerNumber?.toString() || "").toLowerCase().includes(debouncedSearch.toLowerCase()) ||
    row.items.some((Item) => Item.itemName !== undefined && (Item.itemName.itemName?.toString() || "").toLowerCase().includes(debouncedSearch.toLowerCase())) ||
    row.items.some((Item) => Item.itemDescription !== undefined && (Item.itemDescription?.toString() || "").toLowerCase().includes(debouncedSearch.toLowerCase())) ||
    row.items.some((Item) => Boolean(Item.newDescription && String(Item.newDescription).trim() !== '') && (Item.newDescription?.toString() || "").toLowerCase().includes(debouncedSearch.toLowerCase())) ||
    dayjs(row.itemPurchaseDate).format('DD/MM/YYYY').includes(debouncedSearch)
  ) : itemPurchase).sort((a,b) => new Date(b.itemPurchaseDate || b.date) - new Date(a.itemPurchaseDate || a.date))

  const totalPurChaseTotal = newArray.length > 0 ? newArray.reduce((acc, row) => { return acc + row.items.reduce((sum, item) => sum + parseFloat(item.itemQty), 0) }, 0) : 0
  const totalBuyPurChaseTotal = newArray.length > 0 ? newArray.filter((row) => row.items.find((Item) => parseFloat(Item.itemRate) !== 0)).reduce((acc, row) => { return acc + row.items.reduce((sum, item) => sum + parseFloat(item.itemQty), 0) }, 0) : 0
  const totalAmountPurchase = newArray.map((row) => ({ ...row, items: row.items.map((Item) => ({ ...Item, totalCostInfo: Item.itemRate * Item.itemQty })) }))

  const totalPurChaseTotalAmount = totalAmountPurchase.length > 0 ? totalAmountPurchase.reduce((acc, row) => { return acc + row.items.reduce((sum, item) => sum + parseFloat(item.totalCostInfo), 0) }, 0) : 0

  const averageCost = Math.round((totalPurChaseTotalAmount / totalBuyPurChaseTotal) * 100) / 100;

  const handleSearch2 = (e) => {
    const value = e.target.value
    setSearch2(value)
  }
  const newItemOut = [];

  posOut.forEach(row => {
    newItemOut.push({
      _id: row._id,
      outNumber: 'S-' + String(row.factureNumber).padStart(6, '0'),
      itemOutDate: row.invoiceDate,
      reason: "Shop",
      reference: {
        _id: '',
        referenceName: typeof row.customerName === 'string' ? row.customerName : (row.customerName?.Customer || row.customerName?.customerName || '')
      },
      itemsQtyArray: row.items.map((row1) => ({ ...row1, newItemOut: row1.itemQty }))
    })
  })

  itemOut.forEach(row => {
    newItemOut.push({
      _id: row._id,
      outNumber: 'O-' + row.outNumber,
      itemOutDate: row.itemOutDate,
      reason: row.reason,
      reference: row.reference,
      itemsQtyArray: row.itemsQtyArray
    })
  })
  const [filterItemOut, setFilterItemOut] = useState([]);
  useEffect(() => {
    if (selectOptions === 'Month') {
      setFilterItemOut(newItemOut?.filter((row) => dayjs(row.itemOutDate).format('MMMM') === month))
    } else if (selectOptions === 'Year') {
      setFilterItemOut(newItemOut?.filter((row) => dayjs(row.itemOutDate).format('YYYY') === dayjs(startDate).format('YYYY')))
    }
    else if (selectOptions === 'Custom') {
      setFilterItemOut(newItemOut?.filter((row) => filteredData.find((Item) => dayjs(Item).format('DD/MM/YYYY') === dayjs(row.itemOutDate).format('DD/MM/YYYY'))))
    }
    else if (selectOptions === 'All') {
      setFilterItemOut(newItemOut)
    }
  }, [selectOptions, month, startDate, filteredData])

  const parseDate = (dStr) => {
    if (!dStr) return 0;
    const parts = String(dStr).split('/');
    if (parts.length === 3) return new Date(parts[2], parts[1] - 1, parts[0]).getTime();
    return new Date(dStr).getTime();
  };

  const newArray2 = (debouncedSearch2 !== '' ? newItemOut.filter((row) =>
    (row.reason?.toString() || "").toLowerCase().includes(debouncedSearch2.toLowerCase()) ||
    (row.outNumber?.toString() || "").toLowerCase().includes(debouncedSearch2.toLowerCase()) ||
    (row.reference && row.reference.referenceName && row.reference.referenceName.toLowerCase().includes(debouncedSearch2.toLowerCase())) ||
    row.itemsQtyArray.some((Item) => Item.itemName !== undefined && (Item.itemName.itemName?.toString() || "").toLowerCase().includes(debouncedSearch2.toLowerCase())) ||
    row.itemsQtyArray.some((Item) => Item.itemDescription !== undefined && (Item.itemDescription?.toString() || "").toLowerCase().includes(debouncedSearch2.toLowerCase())) ||
    row.itemsQtyArray.some((Item) => Boolean(Item.newDescription && String(Item.newDescription).trim() !== '') && (Item.newDescription?.toString() || "").toLowerCase().includes(debouncedSearch2.toLowerCase())) ||
    dayjs(row.itemOutDate).format('DD/MM/YYYY').includes(debouncedSearch2)
  ) : newItemOut).sort((a,b) => parseDate(b.itemOutDate || b.date) - parseDate(a.itemOutDate || a.date))

  const totalOutTotal = newArray2.length > 0 ? newArray2.reduce((acc, row) => { return acc + row.itemsQtyArray.reduce((sum, item) => sum + (item.newItemOut !== undefined ? parseFloat(item.newItemOut) : 0), 0) }, 0) : 0

  const handleSearch3 = (e) => {
    const value = e.target.value
    setSearch3(value)
  }
  const newArray3 = (debouncedSearch3 !== '' ? itemReturn.filter((row) =>
    (row.reason?.toString() || "").toLowerCase().includes(debouncedSearch3.toLowerCase()) ||
    (row.outNumber?.toString() || "").toLowerCase().includes(debouncedSearch3.toLowerCase()) ||
    (row.reference && row.reference.referenceName && row.reference.referenceName.toLowerCase().includes(debouncedSearch3.toLowerCase())) ||
    (row.itemsQtyArray || []).some((Item) => ((Item.itemName?.itemName || Item.itemName || "").toString().toLowerCase().includes(debouncedSearch3.toLowerCase()))) ||
    (row.itemsQtyArray || []).some((Item) => ((Item.itemDescription || "").toLowerCase().includes(debouncedSearch3.toLowerCase()))) ||
    dayjs(row.itemOutDate).format('DD/MM/YYYY').includes(debouncedSearch3)
  ) : itemReturn).sort((a,b) => parseDate(b.itemReturnDate || b.itemOutDate || b.date) - parseDate(a.itemReturnDate || a.itemOutDate || a.date))
  const totalReturnTotal = newArray3.length > 0 ? newArray3.reduce((acc, row) => { return acc + row.itemsQtyArray.reduce((sum, item) => sum + parseFloat(item.newItemOut), 0) }, 0) : 0

  const handleSearchTransfer = (e) => {
    setSearchTransfer(e.target.value);
  };

  const newArrayTransfers = (debouncedSearchTransfer !== '' ? itemTransfers.filter((row) =>
    (row.reason?.toString() || "").toLowerCase().includes(debouncedSearchTransfer.toLowerCase()) ||
    (row.fromBranchId?.toString() || "").toLowerCase().includes(debouncedSearchTransfer.toLowerCase()) ||
    (row.toBranchId?.toString() || "").toLowerCase().includes(debouncedSearchTransfer.toLowerCase()) ||
    (row.userName?.toString() || "").toLowerCase().includes(debouncedSearchTransfer.toLowerCase()) ||
    (row.userId?.toString() || "").toLowerCase().includes(debouncedSearchTransfer.toLowerCase()) ||
    dayjs(row.date).format('DD/MM/YYYY').includes(debouncedSearchTransfer)
  ) : itemTransfers).sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0));

  const handleExecuteTransfer = async (e) => {
    if (e) e.preventDefault();
    if (!canEditItem) {
      toast.error("You do not have permission to transfer items. Item edit access is required.");
      return;
    }
    if (!transferToBranch) {
      toast.error("Please select a destination branch");
      return;
    }
    const qty = parseFloat(transferQuantity);
    if (isNaN(qty) || qty <= 0) {
      toast.error("Please enter a valid transfer quantity (> 0)");
      return;
    }
    const currentBranch = item[0]?.branchId || 'HQ';
    if (transferToBranch === currentBranch) {
      toast.error("Destination branch must be different from current branch");
      return;
    }
    if (qty > stock) {
      toast.error(`Transfer quantity exceeds available stock (${stock})`);
      return;
    }

    try {
      setTransferLoading(true);
      const res = await axios.post(`${ENDPOINT_URL}/transfer-item`, {
        itemId: id,
        fromBranchId: currentBranch,
        toBranchId: transferToBranch,
        quantity: qty,
        reason: transferReason,
        userId: user?.data?.id || user?.data?.userName || 'User',
        userName: user?.data?.employeeName || user?.data?.userName || 'User'
      });

      if (res.data && (res.data.status === 200 || res.status === 200)) {
        toast.success(res.data.message || "Item transferred successfully!");
        setOpenTransferModal(false);
        setTransferQuantity('');
        setTransferReason('');
        setTransferToBranch('');

        // Refresh data
        handleFetch();
        fetchItem();
      } else {
        toast.error(res.data?.error || "Failed to transfer item");
      }
    } catch (error) {
      console.error("Transfer error:", error);
      toast.error(error.response?.data?.error || "Error executing transfer");
    } finally {
      setTransferLoading(false);
    }
  };

  const [openView, setOpenView] = useState(false);
  const [idView, setIdView] = useState(null);
  const [itemPurchaseView, setItemPurchaseView] = useState(null)
  const handleOpenView = (id) => {
    if (!canViewCosts) return;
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
  const [openView2, setOpenView2] = useState(false);
  const [idView2, setIdView2] = useState(null);
  const [itemPurchaseView2, setItemPurchaseView2] = useState(null)
  const handleOpenView2 = (id) => {
    setOpenView2(true);
    setIdView2(id)
  }
  const handleCloseView2 = () => {
    setOpenView2(false);
    setIdView2(null);
    setItemPurchaseView2(null);
  };
  useEffect(() => {
    const fetchData2 = async () => {

      if (idView2 !== null) {
        try {
          const res = await axios.get(`${ENDPOINT_URL}/get-itemOut/${idView2}`)
          setItemPurchaseView2(res.data.data)
        } catch (error) {
          console.log(error)
        }
      }
    }
    fetchData2()
  }, [idView2])
  return (
    <>
      <Grid container spacing={2}>
        <Grid item xs={show === 1 ? 12 : 9}>
          <div className='itemInfoContainer2'>
            <div style={{ width: '100%', background: 'white' }}>
              {loadingData ? (
                <div style={{ position: 'relative', top: '120px' }}>
                  <Loader />
                </div>
              ) : (
                <div>
                  {item?.filter(row => row._id === id)?.map((row) => (
                    <div key={row._id}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <div style={{ width: '100%', padding: '10px' }}>
                          <Typography style={{ fontWeight: 'bold', fontSize: '20px' }}>{String(row.itemName || '').toUpperCase()}</Typography>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <Typography>{row.typeItem}</Typography>
                            {(row.isUsed || row.itemName?.includes('Ⓤ') || row.condition === 'Used') && (
                              <span style={{
                                backgroundColor: '#fff3e0',
                                color: '#e65100',
                                border: '1px solid #ffe0b2',
                                borderRadius: '4px',
                                padding: '2px 8px',
                                fontSize: '12px',
                                fontWeight: 'bold'
                              }}>
                                Ⓤ USED ITEM
                              </span>
                            )}
                          </div>
                        </div>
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
                          <MenuItem disabled={ItemInfoU.length === 0}>
                            <NavLink to={`/ItemFormUpdate/${row._id}`} className='LinkName' style={{ display: 'flex', gap: '20px', alignItems: 'center', color: 'gray' }}>
                              <EditIcon />
                              <Typography>Edit</Typography>
                            </NavLink>
                          </MenuItem>
                          <Divider />
                          <MenuItem>
                            <NavLink to={`/ItemFormClone/${row._id}`} className='LinkName' style={{ display: 'flex', gap: '20px', alignItems: 'center', color: 'gray' }}>
                              <FileCopy />
                              <Typography>Clone</Typography>
                            </NavLink>
                          </MenuItem>
                          <Divider />
                          <MenuItem onClick={() => { handleShow(2); handleCloseMenu(); }}> <span style={{ color: 'gray' }}>Comments</span> </MenuItem>
                          <MenuItem onClick={() => { handleShow(3); handleCloseMenu(); }}><span style={{ color: 'gray' }}>History</span></MenuItem>
                        </Menu>
                      </div>
                      <Box sx={{ width: '100%' }}>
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
                                label="Out-Summary"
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
                                label="Return-Summary"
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
                                label="Transfer-Summary"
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
                                label="Total-Summary"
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
                            </TabList>
                          </Box>
                          <TabPanel value="1" sx={{ height: 'calc(100vh - 230px)', overflow: 'hidden', overflowY: 'scroll' }}>
                            <div>

                              <Card sx={{ marginBottom: '20px' }}>
                                <CardContent sx={{ width: "100%" }}>
                                  <div style={{ display: 'flex', justifyContent: 'space-between', padding: '20px', fontSize: '20px', marginBottom: '5px' }}>
                                    <table style={{ marginBottom: '5px' }}>
                                      <tbody>
                                        <tr>
                                          <th align='left' style={{ height: '30px' }}><span >Name</span></th>
                                          <td><span style={{ color: 'gray' }}>{String(row.itemName || '').toUpperCase()}</span></td>
                                        </tr>
                                        <tr>
                                          <th align='left' style={{ height: '30px' }}><span >Condition</span></th>
                                          <td>
                                            {(row.isUsed || row.itemName?.includes('Ⓤ') || row.condition === 'Used') ? (
                                              <span style={{ backgroundColor: '#fff3e0', color: '#e65100', border: '1px solid #ffe0b2', borderRadius: '4px', padding: '2px 8px', fontSize: '13px', fontWeight: 'bold' }}>
                                                Ⓤ Used Item
                                              </span>
                                            ) : (
                                              <span style={{ color: 'gray' }}>New</span>
                                            )}
                                          </td>
                                        </tr>
                                        <tr>
                                          <th align='left' style={{ height: '30px' }}><span >Store</span></th>
                                          <td><span style={{ color: 'gray' }}>{String(row.itemStore || '').toUpperCase()}</span></td>
                                        </tr>
                                        <tr>
                                          <th align='left' style={{ height: '30px' }}><span >Category</span></th>
                                          <td><span style={{ color: 'gray' }}>{String(row.itemCategory || '').toUpperCase()}</span></td>
                                        </tr>
                                        <tr>
                                          <th align='left' style={{ height: '30px' }}><span >Brand</span></th>
                                          <td style={{ color: 'gray' }}><span>{String(row.itemBrand || '').toUpperCase()}</span></td>
                                        </tr>
                                        <tr>
                                          <th align='left' style={{ height: '30px' }}><span >Item #</span></th>
                                          <td style={{ color: 'gray' }}><span>{row.itemUpc.newCode}</span>-<span>{String(row.itemUpc.itemNumber).padStart(6, '0')}</span></td>
                                        </tr>
                                        <tr>
                                          <th align='left' style={{ height: '30px' }}><span >Action</span></th>
                                          <td style={{ color: 'gray' }}>   <DeleteTooltip title="Delete-Image">
                                            <span>                  <IconButton disabled={user?.data?.role !== 'CEO'} onClick={handleDeleteImage}>
                                              <DeleteIcon style={{ cursor: 'pointer', color: 'red' }} />
                                            </IconButton>
                                            </span>
                                          </DeleteTooltip></td>
                                        </tr>

                                      </tbody>
                                    </table>
                                    <div style={{ height: '250px', width: '500px' }}>
                                      <div style={{ width: '100%' }}>
                                        {
                                          loadingData1 ? <div>
                                            <Loader />
                                          </div> :
                                            <div>
                                              {
                                                imagesURL !== null ?
                                                  (
                                                    <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                                                      <img src={normalizeImageSrc(imagesURL)} alt={row.itemName} onError={() => setImagesURL(null)} style={{ maxWidth: '100%', maxHeight: '250px', objectFit: 'contain' }} />
                                                    </div>
                                                  )
                                                  : (
                                                    <>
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
                                                          <button type='submit' className='btnCustomer6' onClick={handleImageSubmit}>Upload</button>
                                                        </>

                                                        : <input onChange={handleBase64} type='file' />
                                                      }
                                                    </>
                                                  )
                                              }
                                            </div>
                                        }
                                      </div>
                                    </div>
                                  </div>
                                  <div style={{ display: 'flex', gap: '15px', padding: '20px', justifyContent: 'space-between', fontSize: '20px', marginTop: '5px' }}>
                                    <table>
                                      <tbody>
                                        <tr>
                                          <th align='left' style={{ height: '30px' }}><span >Manufacturer</span></th>
                                          <td><span style={{ color: 'gray' }}>{String(row.itemManufacturer || '').toUpperCase()}</span></td>
                                        </tr>
                                      </tbody>
                                      <tbody>
                                        {
                                          row.itemDimension ? (
                                            <tr>
                                              <th align='left' style={{ height: '30px' }}><span >Dimension</span></th>
                                              <td style={{ color: 'gray' }}><span>{row.itemDimension}</span><span> MTR</span></td>
                                            </tr>
                                          ) : <tr>
                                            <th align='left' style={{ height: '30px' }}><span >Dimension</span></th>
                                            <td style={{ color: 'gray' }}><span>0</span><span>MTR</span></td>
                                          </tr>
                                        }
                                      </tbody>
                                      {canViewCosts && (
                                        <tbody>
                                          <tr>
                                            <th align='left' ><span >Cost Unit Price</span></th>
                                            <td style={{ color: 'gray' }}><span data-prefix >$</span>{row.itemCostPrice}</td>
                                          </tr>
                                        </tbody>
                                      )}
                                    </table>

                                    <table >
                                      <tbody>
                                        <tr>
                                          <th align='left' style={{ height: '30px' }}><span >Unit</span></th>
                                          <td style={{ color: 'gray' }}><span>{String(row.unit || '').toUpperCase()}</span></td>
                                        </tr>
                                      </tbody>
                                      <tbody>
                                        {
                                          row.itemWeight ? (
                                            <tr>
                                              <th align='left' style={{ height: '30px' }}><span >Weight</span></th>
                                              <td style={{ color: 'gray' }}><span>{row.itemWeight}</span><span> Kg</span></td>
                                            </tr>
                                          ) : <tr>
                                            <th align='left' style={{ height: '30px' }}><span >Weight</span></th>
                                            <td style={{ color: 'gray' }}><span>{0}</span><span> Kg</span></td>
                                          </tr>
                                        }
                                      </tbody>
                                      <tbody>
                                        <tr>
                                          <th align='left'><span >Sale Unit Price</span></th>
                                          <td style={{ color: 'gray' }}><span data-prefix >$</span>{row.itemSellingPrice}</td>
                                        </tr>
                                      </tbody>
                                    </table>
                                  </div>
                                  <div style={{ padding: '20px', fontSize: '20px' }}>
                                    <table >
                                      <tbody>
                                        <tr>
                                          <th align='left' style={{ height: '30px' }}><span >Stock</span></th>
                                          <td align='left' style={{ color: 'gray', textAlign: 'left' }}>
                                            {String(row.typeItem || '').trim().toLowerCase() === 'services' || String(row.typeItem || '').trim().toLowerCase() === 'service' ? (
                                              <span style={{ backgroundColor: '#e0f2fe', color: '#0369a1', border: '1px solid #7dd3fc', borderRadius: '12px', padding: '3px 10px', fontSize: '13px', fontWeight: 700 }}>
                                                SERVICE (Non-Stock)
                                              </span>
                                            ) : (
                                              <> {row.itemQuantity} {completed === true ? <> {row.itemQuantity !== stock ? <button onClick={fetchStock} className='btnCustomer'>  sync</button> : ''}</> : ""} </>
                                            )}
                                          </td>
                                        </tr>
                                      </tbody>
                                    </table>
                                    <table >
                                      <tbody>
                                        <tr>
                                          <th align='left' style={{ height: '30px' }}><span >Description</span></th>
                                          <td>
                                            <pre style={{ display: 'inline-block', fontFamily: 'system-ui', width: '100%', lineHeight: '20px', color: 'gray' }}>{String(row.itemDescription || '').toUpperCase()}</pre>
                                          </td>
                                        </tr>
                                      </tbody>
                                    </table>
                                  </div>
                                </CardContent>
                              </Card>

                            </div>
                          </TabPanel>
                          <TabPanel value="2" sx={{ height: 'calc(100vh - 230px)', overflow: 'hidden', overflowY: 'scroll' }}>
                            <Card>
                              <CardContent>
                                <section style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                  <Card sx={{ position: 'relative', width: '200px', backgroundColor: '#202a5a', color: 'white', marginBottom: '10px', textAlign: 'center' }}>
                                    <CardContent>
                                      <Typography sx={{ textAlign: 'center', width: '100%' }}>Total Purchase: {totalPurChaseTotal !== undefined ? totalPurChaseTotal : 0}</Typography>
                                    </CardContent>
                                  </Card>
                                  <Card hidden={!canViewCosts}>
                                    <CardContent>
                                      <PieChart series={[{
                                        data: [
                                          {
                                            "id": 1,
                                            "label": "Quantity Buy",
                                            "value": totalBuyPurChaseTotal,
                                          },
                                          {
                                            "id": 2,
                                            "label": "Total Cost",
                                            "value": totalPurChaseTotalAmount,
                                          },
                                          {
                                            "id": 3,
                                            "label": "Average Cost",
                                            "value": averageCost,
                                          }
                                        ], innerRadius: 80
                                      }]} {...size}>
                                        <PieCenterLabel >Average Cost ${averageCost}</PieCenterLabel>
                                      </PieChart>
                                    </CardContent>
                                  </Card>
                                </section>

                                <section style={{ position: 'relative', float: 'right', padding: '10px' }}>
                                  <TextField
                                    label='search'
                                    id='search'
                                    value={search}
                                    variant="standard"
                                    onChange={handleSearch}
                                  />
                                </section>
                                <table className="secondTable" style={{ fontSize: '80%', marginBottom: '5px', border: '1px solid #DDD', width: '100%' }}>
                                  <thead>
                                    <tr>
                                      <th style={{ padding: '10px', border: '1px solid #DDD', backgroundColor: '#e8f7fe' }}>#</th>
                                      <th style={{ padding: '10px', border: '1px solid #DDD', backgroundColor: '#e8f7fe' }}>Date</th>
                                      <th style={{ padding: '10px', border: '1px solid #DDD', backgroundColor: '#e8f7fe' }}>Manufacturer</th>
                                      <th style={{ padding: '10px', border: '1px solid #DDD', backgroundColor: '#e8f7fe' }}>Reference</th>
                                      <th style={{ padding: '10px', border: '1px solid #DDD', backgroundColor: '#e8f7fe' }}>Reason</th>
                                      {canViewCosts && <th style={{ padding: '10px', border: '1px solid #DDD', backgroundColor: '#e8f7fe' }}>Rate</th>}
                                      <th style={{ padding: '10px', border: '1px solid #DDD', backgroundColor: '#e8f7fe' }}> Qty</th>
                                      {canViewCosts && <th style={{ padding: '10px', border: '1px solid #DDD', backgroundColor: '#e8f7fe' }}> Action</th>}
                                    </tr>
                                  </thead>
                                  <tbody>
                                    {
                                      newArray.map((row) => (
                                        <tr key={row._id}>
                                          <td style={{ textAlign: 'left', width: '30px' }}>{row.itemPurchaseNumber}</td>
                                          <td style={{ textAlign: 'left', width: '30px', borderLeft: '1px solid #DDD' }}>{dayjs(row.itemPurchaseDate).format('DD/MM/YYYY')}</td>
                                          <td style={{ textAlign: 'left', width: '100px', borderLeft: '1px solid #DDD' }}>{row.manufacturer}</td>
                                          <td style={{ textAlign: 'left', width: '50px', borderLeft: '1px solid #DDD' }}>{row.manufacturerNumber}</td>
                                          <td style={{ textAlign: 'left', width: '250px', borderLeft: '1px solid #DDD' }}>{getPurchaseReasonDisplay(row, projectsList)}</td>
                                          {canViewCosts && (
                                            <td style={{ textAlign: 'left', width: '40px', borderLeft: '1px solid #DDD' }}>
                                              {row.items.filter(Item => parseFloat(Item.itemQty) >= 0).map((Item, i) => (
                                                <p key={i}>
                                                  <span>${Item.itemRate}</span>
                                                </p>
                                              ))}
                                            </td>
                                          )}
                                          <td style={{ textAlign: 'left', width: '40px', borderLeft: '1px solid #DDD' }}>
                                            {row.items.filter(Item => Item.itemName?._id === id).map((Item, i) => (
                                              <p key={i}>
                                                <span>{Item.itemQty}</span>
                                              </p>
                                            ))}
                                          </td>
                                          {canViewCosts && (
                                            <td style={{ textAlign: 'left', width: '40px', borderLeft: '1px solid #DDD' }}>
                                              <ViewTooltip title="View">
                                                <span>
                                                  <IconButton onClick={() => handleOpenView(row._id)}>
                                                    <VisibilityIcon style={{ color: '#202a5a' }} />
                                                  </IconButton>
                                                </span>
                                              </ViewTooltip>
                                            </td>
                                          )}
                                        </tr>
                                      ))
                                    }
                                  </tbody>
                                </table>
                              </CardContent>
                            </Card>
                          </TabPanel>
                          <TabPanel value="3" sx={{ height: 'calc(100vh - 230px)', overflow: 'hidden', overflowY: 'scroll' }}>
                            <Card>
                              <CardContent>
                                <Card sx={{ position: 'relative', width: '200px', backgroundColor: '#202a5a', color: 'white', marginBottom: '10px', textAlign: 'center' }}>
                                  <CardContent>
                                    <Typography sx={{ textAlign: 'center', width: '100%' }}>Total Out: {totalOutTotal !== undefined ? totalOutTotal : 0}</Typography>
                                  </CardContent>
                                </Card>
                                <section style={{ position: 'relative', padding: '10px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>

                                  <TextField
                                    label='search'
                                    id='search2'
                                    value={search2}
                                    variant="standard"
                                    onChange={handleSearch2}
                                  />
                                </section>
                                <table className="secondTable" style={{ fontSize: '80%', marginBottom: '5px', border: '1px solid #DDD', width: '100%' }}>
                                  <thead>
                                    <tr>
                                      <th style={{ padding: '10px', border: '1px solid #DDD', backgroundColor: '#e8f7fe' }}>#</th>
                                      <th style={{ padding: '10px', border: '1px solid #DDD', backgroundColor: '#e8f7fe' }}>Date</th>
                                      <th style={{ padding: '10px', border: '1px solid #DDD', backgroundColor: '#e8f7fe' }}>Reason</th>
                                      <th style={{ padding: '10px', border: '1px solid #DDD', backgroundColor: '#e8f7fe' }}>Description</th>
                                      <th style={{ padding: '10px', border: '1px solid #DDD', backgroundColor: '#e8f7fe' }}> Qty</th>
                                      <th style={{ padding: '10px', border: '1px solid #DDD', backgroundColor: '#e8f7fe' }}> Action</th>
                                    </tr>
                                  </thead>
                                  <tbody>
                                    {
                                      newArray2.map((row) => (
                                        <tr key={row._id}>
                                          <td style={{ textAlign: 'left', width: '30px' }}>{row.outNumber}</td>
                                          <td style={{ textAlign: 'left', width: '30px', borderLeft: '1px solid #DDD' }}>{dayjs(row.itemOutDate).format('DD/MM/YYYY')}</td>
                                          <td style={{ textAlign: 'left', width: '100px', borderLeft: '1px solid #DDD' }}>{row.reason}</td>
                                          <td style={{ textAlign: 'left', width: '250px', borderLeft: '1px solid #DDD' }}>
                                            {row.reason === 'Project' ? (() => {
                                              const proj = projectsList.find(p => p._id === row.reference?._id);
                                              return proj ? `P-${String(proj.projectNumber).padStart(6, '0')} / ${row.reference?.referenceName || ''}` : (row.reference !== undefined ? row.reference.referenceName : '');
                                            })() : (row.reference !== undefined ? row.reference.referenceName : '')}
                                          </td>
                                          <td style={{ textAlign: 'left', width: '40px', borderLeft: '1px solid #DDD' }}>
                                            {row.itemsQtyArray.map((Item, i) => (
                                              <p key={i}>
                                                <span>{Item.newItemOut}</span>
                                              </p>
                                            ))}
                                          </td>
                                          <td style={{ textAlign: 'left', width: '40px', borderLeft: '1px solid #DDD' }}>
                                            {row.reason !== 'Shop' && (
                                              <ViewTooltip title="View">
                                                <span>
                                                  <IconButton onClick={() => handleOpenView2(row._id)}>
                                                    <VisibilityIcon style={{ color: '#202a5a' }} />
                                                  </IconButton>
                                                </span>
                                              </ViewTooltip>
                                            )}
                                          </td>
                                        </tr>
                                      ))
                                    }
                                  </tbody>
                                </table>
                              </CardContent>
                            </Card>
                          </TabPanel>
                          <TabPanel value="4" sx={{ height: 'calc(100vh - 230px)', overflow: 'hidden', overflowY: 'scroll' }}>
                            <Card>
                              <CardContent>
                                <Card sx={{ position: 'relative', width: '200px', backgroundColor: '#202a5a', color: 'white', marginBottom: '10px', textAlign: 'center' }}>
                                  <CardContent>
                                    <Typography sx={{ textAlign: 'center', width: '100%' }}>Total Return: {totalReturnTotal !== undefined ? totalReturnTotal : 0}</Typography>
                                  </CardContent>
                                </Card>
                                <section style={{ position: 'relative', float: 'right', padding: '10px' }}>
                                  <TextField
                                    label='search'
                                    id='search2'
                                    value={search3}
                                    variant="standard"
                                    onChange={handleSearch3}
                                  />
                                </section>
                                <table className="secondTable" style={{ fontSize: '80%', marginBottom: '5px', border: '1px solid #DDD', width: '100%' }}>
                                  <thead>
                                    <tr>
                                      <th style={{ padding: '10px', border: '1px solid #DDD', backgroundColor: '#e8f7fe' }}>#</th>
                                      <th style={{ padding: '10px', border: '1px solid #DDD', backgroundColor: '#e8f7fe' }}>Date</th>
                                      <th style={{ padding: '10px', border: '1px solid #DDD', backgroundColor: '#e8f7fe' }}>Reason</th>
                                      <th style={{ padding: '10px', border: '1px solid #DDD', backgroundColor: '#e8f7fe' }}>Description</th>
                                      <th style={{ padding: '10px', border: '1px solid #DDD', backgroundColor: '#e8f7fe' }}> Qty</th>
                                    </tr>
                                  </thead>
                                  <tbody>
                                    {
                                      newArray3.map((row) => {
                                        const isSupRet = String(row.reason || '').trim().toLowerCase() === 'supplier return';
                                        return (
                                        <tr key={row._id} style={isSupRet ? { backgroundColor: '#fff7ed' } : undefined}>
                                          <td style={{ textAlign: 'left', width: '60px' }}>{row.outNumber}</td>
                                          <td style={{ textAlign: 'left', width: '30px', borderLeft: '1px solid #DDD' }}>{dayjs(row.itemOutDate).format('DD/MM/YYYY')}</td>
                                          <td style={{ textAlign: 'left', width: '130px', borderLeft: '1px solid #DDD' }}>
                                            {isSupRet ? (
                                              <span style={{ display: 'inline-block', padding: '2px 7px', borderRadius: '10px', backgroundColor: '#fee2e2', color: '#b91c1c', fontWeight: 700, fontSize: '10px' }}>
                                                SUPPLIER RETURN
                                              </span>
                                            ) : row.reason}
                                          </td>
                                          <td style={{ textAlign: 'left', width: '200px', borderLeft: '1px solid #DDD' }}>
                                            {isSupRet ? (
                                              <span>
                                                <strong>{row.linkedPurchaseRef || row.reference?.referenceName || ''}</strong>
                                                {row.linkedPurchaseRef && row.supplierName ? ` / ${row.supplierName}` : ''}
                                                {row.description ? ` — ${row.description}` : ''}
                                              </span>
                                            ) : row.reason === 'Project' ? (() => {
                                              const proj = projectsList.find(p => p._id === row.reference?._id);
                                              return proj ? `P-${String(proj.projectNumber).padStart(6, '0')} / ${row.reference?.referenceName || ''}` : (row.reference !== undefined ? row.reference.referenceName : '');
                                            })() : (row.reference !== undefined ? row.reference.referenceName : '')}
                                          </td>
                                          <td style={{ textAlign: 'left', width: '55px', borderLeft: '1px solid #DDD' }}>
                                            {row.itemsQtyArray.map((Item, i) => (
                                              <p key={i} style={isSupRet ? { color: '#b91c1c', fontWeight: 700 } : undefined}>
                                                <span>{isSupRet ? `-${Item.newItemOut}` : Item.newItemOut}</span>
                                              </p>
                                            ))}
                                          </td>
                                        </tr>
                                        );
                                      })
                                    }
                                  </tbody>
                                </table>
                              </CardContent>
                            </Card>
                          </TabPanel>
                          <TabPanel value="5" sx={{ height: 'calc(100vh - 230px)', overflow: 'hidden', overflowY: 'scroll' }}>
                            <Card>
                              <CardContent>
                                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px', marginBottom: '15px' }}>
                                  <div style={{ display: 'flex', gap: '15px', alignItems: 'center', flexWrap: 'wrap' }}>
                                    <Card sx={{ backgroundColor: '#202a5a', color: 'white', padding: '5px 15px', textAlign: 'center', minWidth: '130px' }}>
                                      <Typography variant="caption" sx={{ color: '#90caf9', display: 'block' }}>Branch</Typography>
                                      <Typography variant="body1" sx={{ fontWeight: 'bold' }}>{row.branchId || localStorage.getItem('selectedBranch') || 'HQ'}</Typography>
                                    </Card>
                                    <Card sx={{ backgroundColor: '#2e7d32', color: 'white', padding: '5px 15px', textAlign: 'center', minWidth: '110px' }}>
                                      <Typography variant="caption" sx={{ color: '#c8e6c9', display: 'block' }}>Live Stock</Typography>
                                      <Typography variant="body1" sx={{ fontWeight: 'bold' }}>
                                        {(String(row.typeItem || '').trim().toLowerCase() === 'services' || String(row.typeItem || '').trim().toLowerCase() === 'service') ? 'SERVICE (Non-Stock)' : stock}
                                      </Typography>
                                    </Card>
                                    <Card sx={{ backgroundColor: '#d32f2f', color: 'white', padding: '5px 15px', textAlign: 'center', minWidth: '120px' }}>
                                      <Typography variant="caption" sx={{ color: '#ffcdd2', display: 'block' }}>Transfer Out</Typography>
                                      <Typography variant="body1" sx={{ fontWeight: 'bold' }}>{totalTransferOut}</Typography>
                                    </Card>
                                    <Card sx={{ backgroundColor: '#0288d1', color: 'white', padding: '5px 15px', textAlign: 'center', minWidth: '120px' }}>
                                      <Typography variant="caption" sx={{ color: '#b3e5fc', display: 'block' }}>Transfer In</Typography>
                                      <Typography variant="body1" sx={{ fontWeight: 'bold' }}>{totalTransferIn}</Typography>
                                    </Card>
                                  </div>
                                  {canEditItem && !(String(row.typeItem || '').trim().toLowerCase() === 'services' || String(row.typeItem || '').trim().toLowerCase() === 'service') && (
                                    <Button
                                      variant="contained"
                                      startIcon={<SwapHorizIcon />}
                                      onClick={() => setOpenTransferModal(true)}
                                      disabled={stock <= 0}
                                      sx={{
                                        backgroundColor: '#202a5a',
                                        color: 'white',
                                        fontWeight: 'bold',
                                        padding: '8px 20px',
                                        borderRadius: '8px',
                                        '&:hover': {
                                          backgroundColor: '#161e40'
                                        }
                                      }}
                                    >
                                      Transfer Item
                                    </Button>
                                  )}
                                </div>

                                <section style={{ display: 'flex', justifyContent: 'flex-end', padding: '5px 0 15px 0' }}>
                                  <TextField
                                    label="Search Transfers"
                                    id="searchTransfer"
                                    value={searchTransfer}
                                    variant="standard"
                                    onChange={handleSearchTransfer}
                                    placeholder="Branch, Reason, User..."
                                    sx={{ width: '250px' }}
                                  />
                                </section>

                                <table className="secondTable" style={{ fontSize: '80%', marginBottom: '5px', border: '1px solid #DDD', width: '100%' }}>
                                  <thead>
                                    <tr>
                                      <th style={{ padding: '10px', border: '1px solid #DDD', backgroundColor: '#e8f7fe' }}>#</th>
                                      <th style={{ padding: '10px', border: '1px solid #DDD', backgroundColor: '#e8f7fe' }}>Date</th>
                                      <th style={{ padding: '10px', border: '1px solid #DDD', backgroundColor: '#e8f7fe' }}>Type</th>
                                      <th style={{ padding: '10px', border: '1px solid #DDD', backgroundColor: '#e8f7fe' }}>From Branch</th>
                                      <th style={{ padding: '10px', border: '1px solid #DDD', backgroundColor: '#e8f7fe' }}>To Branch</th>
                                      <th style={{ padding: '10px', border: '1px solid #DDD', backgroundColor: '#e8f7fe' }}>Qty</th>
                                      <th style={{ padding: '10px', border: '1px solid #DDD', backgroundColor: '#e8f7fe' }}>Transferred By</th>
                                      <th style={{ padding: '10px', border: '1px solid #DDD', backgroundColor: '#e8f7fe' }}>Reason / Note</th>
                                    </tr>
                                  </thead>
                                  <tbody>
                                    {newArrayTransfers.length === 0 ? (
                                      <tr>
                                        <td colSpan={8} style={{ textAlign: 'center', padding: '20px', color: 'gray' }}>
                                          No transfer history found for this item.
                                        </td>
                                      </tr>
                                    ) : (
                                      newArrayTransfers.map((tRow, i) => {
                                        const curB = row.branchId || localStorage.getItem('selectedBranch') || 'HQ';
                                        const isOut = tRow.fromBranchId === curB || (String(tRow.itemId?._id || tRow.itemId) === String(id) && tRow.toBranchId !== curB);
                                        return (
                                          <tr key={tRow._id || i}>
                                            <td style={{ textAlign: 'left', width: '30px' }}>{i + 1}</td>
                                            <td style={{ textAlign: 'left', width: '90px', borderLeft: '1px solid #DDD' }}>
                                              {dayjs(tRow.date).format('DD/MM/YYYY HH:mm')}
                                            </td>
                                            <td style={{ textAlign: 'center', width: '110px', borderLeft: '1px solid #DDD' }}>
                                              <span
                                                style={{
                                                  backgroundColor: isOut ? '#ffebee' : '#e8f5e9',
                                                  color: isOut ? '#c62828' : '#2e7d32',
                                                  fontWeight: 'bold',
                                                  padding: '3px 8px',
                                                  borderRadius: '12px',
                                                  fontSize: '11px',
                                                  display: 'inline-block'
                                                }}
                                              >
                                                {isOut ? 'TRANSFER OUT' : 'TRANSFER IN'}
                                              </span>
                                            </td>
                                            <td style={{ textAlign: 'left', width: '100px', borderLeft: '1px solid #DDD', fontWeight: 'bold' }}>
                                              {tRow.fromBranchId || 'HQ'}
                                            </td>
                                            <td style={{ textAlign: 'left', width: '100px', borderLeft: '1px solid #DDD', fontWeight: 'bold' }}>
                                              {tRow.toBranchId}
                                            </td>
                                            <td style={{ textAlign: 'left', width: '50px', borderLeft: '1px solid #DDD', fontWeight: 'bold', color: isOut ? '#c62828' : '#2e7d32' }}>
                                              {isOut ? `-${tRow.quantity}` : `+${tRow.quantity}`}
                                            </td>
                                            <td style={{ textAlign: 'left', width: '120px', borderLeft: '1px solid #DDD' }}>
                                              {tRow.userName || tRow.userId || 'User'}
                                            </td>
                                            <td style={{ textAlign: 'left', borderLeft: '1px solid #DDD' }}>
                                              {tRow.reason || '-'}
                                            </td>
                                          </tr>
                                        );
                                      })
                                    )}
                                  </tbody>
                                </table>
                              </CardContent>
                            </Card>
                          </TabPanel>
                          <TabPanel value="6" sx={{ height: 'calc(100vh - 230px)', overflow: 'hidden', overflowY: 'scroll' }}>
                            <Card sx={{ position: 'relative', top: '90px' }}>
                              <CardContent>
                                <Typography sx={{ textAlign: 'center', color: 'gray' }}>Summary</Typography>
                                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                  <PieChart
                                    colors={['#1976d2', '#d32f2f', '#f57c00', '#388e3c', '#7b1fa2']}
                                    series={[
                                      {
                                        arcLabel: (item) => `${item.label}(${item.value})`,
                                        arcLabelMinAngle: 25,
                                        highlightScope: { faded: 'global', highlighted: 'item' },
                                        faded: { innerRadius: 30, additionalRadius: -30, color: 'gray' },
                                        data: [
                                          {
                                            "id": 1,
                                            "label": "I-Purchase",
                                            "value": totalPurchase,
                                          },
                                          {
                                            "id": 2,
                                            "label": "I-Out",
                                            "value": totalGeneralOut,
                                          },
                                          ...(totalTransferOut > 0 ? [{
                                            "id": 3,
                                            "label": "Transfer-Out",
                                            "value": totalTransferOut,
                                          }] : []),
                                          ...(totalTransferIn > 0 ? [{
                                            "id": 4,
                                            "label": "Transfer-In",
                                            "value": totalTransferIn,
                                          }] : []),
                                          {
                                            "id": 5,
                                            "label": "Stock",
                                            "value": stock,
                                          }
                                        ],
                                      },
                                    ]}
                                    width={500}
                                    height={250}
                                    sx={{
                                      [`& .${pieArcLabelClasses.root}`]: {
                                        fill: 'white',
                                        fontWeight: 'bold',
                                        fontSize: '12px'
                                      },
                                    }}
                                  />
                                </div>
                              </CardContent>
                            </Card>
                          </TabPanel>
                        </TabContext>
                      </Box>


                    </div>
                  ))
                  }
                </div>
              )}
            </div>
          </div>
        </Grid>
        {show === 2 ?
          <Grid item xs={3}>
            <div className='itemInfoContainer2'>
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
                        label="Message"
                        id="Message"
                        value={reason}
                        onChange={(e) => setReason(e.target.value)}
                        multiline
                        rows={4}
                        fullWidth
                      />
                    </Grid>
                    <Grid item xs={12}>
                      <button type="submit" className='btnCustomer'>Post Comment</button>
                    </Grid>
                  </Grid>
                </form>
                <br />
                <div style={{ height: 'calc(100vh - 230px)', overflow: 'hidden', overflowY: 'scroll' }}>
                  {Comments1.map((row, i) => (
                    <div key={i} style={{ display: 'flex', gap: '20px', padding: '10px', borderBottom: '1px solid #DDD' }}>
                      <div style={{ width: '40px', height: '40px', borderRadius: '50%', backgroundColor: 'gray', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white' }}>
                        {String(row.CommentInfo?.person || 'U').charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <Typography sx={{ fontWeight: 'bold' }}>{row.CommentInfo.person}</Typography>
                        <Typography sx={{ color: 'gray', fontSize: '12px' }}>{dayjs(row.dateComment).format('DD MMMM YYYY [at] HH:mm')}</Typography>
                        <pre style={{ fontFamily: 'inherit', whiteSpace: 'pre-wrap' }}>{row.CommentInfo.reason}</pre>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </Grid>
          : ''
        }
        {show === 3 ?
          <Grid item xs={3}>
            <div className='itemInfoContainer2'>
              <div style={{ padding: '10px' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
                  <p>HISTORY</p>
                  <ViewTooltip title="Close" placement='left'>
                    <IconButton onClick={() => handleShow(1)} style={{ position: 'relative', float: 'right' }}>
                      <Close style={{ color: '#202a5a' }} />
                    </IconButton>
                  </ViewTooltip>
                </div>
                <div style={{ height: '600px', overflow: 'hidden', overflowY: 'scroll' }}>
                  {notification.map((row, i) => (
                    <div key={i} style={{ display: 'flex', gap: '20px', padding: '10px', borderBottom: '1px solid #DDD' }}>
                      <div style={{ width: '40px', height: '40px', borderRadius: '50%', backgroundColor: '#202a5a', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white' }}>
                        {String(row.person || 'U').charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <Typography sx={{ fontWeight: 'bold' }}>{row.person}</Typography>
                        <Typography sx={{ color: 'gray', fontSize: '12px' }}>{dayjs(row.dateNotification).format('DD MMMM YYYY [at] HH:mm')}</Typography>
                        <Typography>{row.notification}</Typography>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </Grid>
          : ''
        }
      </Grid>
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
              <p style={{ color: 'red', fontSize: '14px' }}>{errorMessage}</p>
              <br />
              <button className='btnCustomer' onClick={handleCloseError}>
                Try Again
              </button>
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
        onClose={handleCloseDelete}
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
                <button onClick={handleCloseDelete} className='btnCustomer'>
                  Close
                </button>
              </div>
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
                                itemPurchaseView.items.filter(row => parseFloat(row.itemQty) > 0 || Boolean(row.newDescription && String(row.newDescription).trim() !== '')).map((row, i) => (
                                  <TableRow key={row.idRow}>
                                    {
                                      Boolean(row.newDescription && String(row.newDescription).trim() !== '' && (!row.itemName || (typeof row.itemName === 'string' ? row.itemName.trim() === '' : !row.itemName._id && !row.itemName.itemName))) ?
                                        <TableCell colSpan={9} align="center" sx={{ fontWeight: 'bold' }}>{row.newDescription}</TableCell>
                                        :
                                        <>
                                          <TableCell sx={id === row.itemName?._id ? { backgroundColor: '#202a5a', color: 'white' } : null}>{i + 1}</TableCell>
                                          <TableCell sx={id === row.itemName?._id ? { backgroundColor: '#202a5a', color: 'white' } : null}>
                                            {row.itemName?.itemName || (row.itemName?._id === id ? rowData?.itemName : '') || row.itemName?.name || (typeof row.itemName === 'string' ? row.itemName : '') || ''}
                                          </TableCell>
                                          <TableCell sx={id === row.itemName?._id ? { backgroundColor: '#202a5a', color: 'white' } : null}>{row.itemDescription}</TableCell>
                                          <TableCell sx={id === row.itemName?._id ? { backgroundColor: '#202a5a', color: 'white' } : null}>{row.itemQty}</TableCell>
                                          <TableCell sx={id === row.itemName?._id ? { backgroundColor: '#202a5a', color: 'white' } : null}>{parseFloat(row.itemRate).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</TableCell>
                                          <TableCell sx={id === row.itemName?._id ? { backgroundColor: '#202a5a', color: 'white' } : null}>FC{row.totalAmountFC !== undefined ? parseFloat(row.totalAmountFC).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',') : 0}</TableCell>
                                          <TableCell sx={id === row.itemName?._id ? { backgroundColor: '#202a5a', color: 'white' } : null}>{row.Taux !== undefined ? parseFloat(row.Taux).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',') : 0}</TableCell>
                                          <TableCell sx={id === row.itemName?._id ? { backgroundColor: '#202a5a', color: 'white' } : null}>${parseFloat(row.totalAmount).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</TableCell>
                                          <TableCell sx={id === row.itemName?._id ? { backgroundColor: '#202a5a', color: 'white' } : null}>{row.fcConvertToUsdTotal !== undefined ? parseFloat(row.fcConvertToUsdTotal).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',') : 0}</TableCell>
                                        </>
                                    }
                                  </TableRow>
                                ))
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
      <Modal disableEnforceFocus disableRestoreFocus
        open={openView2}
        onClose={handleCloseView2}
        aria-labelledby="modal-modal-title"
        aria-describedby="modal-modal-description"
      >
        <Box sx={{ ...style, width: 850 }}>
          <ViewTooltip title="Close" placement='left'>
            <IconButton onClick={handleCloseView2} style={{ position: 'relative', float: 'right' }}>
              <Close style={{ color: '#202a5a' }} />
            </IconButton>
          </ViewTooltip>
          {
            itemPurchaseView2 !== null ?
              <div>
                <Typography id="modal-modal-title" variant="h6" component="h2">
                  <span>{itemPurchaseView2.Create.person} </span><span> Create O-0{itemPurchaseView2.outNumber}</span> on <span>{itemPurchaseView2.Create.dateComment}</span>
                </Typography>
                <Grid container style={{ alignItems: 'center', padding: '15px' }} spacing={2}>

                  <Grid container style={{ alignItems: 'center', padding: '15px' }} spacing={2}>

                    <Grid item xs={12}>
                      <Box sx={{ height: 600, width: '100%' }}>
                        <Table style={{ marginBottom: '5px' }}>
                          <TableBody>
                            <TableRow>
                              <TableCell>Return Date</TableCell>
                              <TableCell colSpan={3}>{dayjs(itemPurchaseView2.itemOutDate).format('DD/MM/YYYY')}</TableCell>
                            </TableRow>
                            <TableRow>
                              <TableCell>Reason</TableCell>
                              <TableCell colSpan={3}>{itemPurchaseView2.reason !== undefined ? itemPurchaseView2.reason : ''}</TableCell>
                            </TableRow>
                            <TableRow>
                              <TableCell>Reference</TableCell>
                              <TableCell colSpan={3}>{itemPurchaseView2.reference !== undefined ? itemPurchaseView2.reference.referenceName : ''}</TableCell>
                            </TableRow>
                            <TableRow>
                              <TableCell>Description</TableCell>
                              <TableCell colSpan={3}>{itemPurchaseView2.description !== undefined ? itemPurchaseView2.description : ''}</TableCell>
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
                              </TableRow>
                            </TableHead>
                            <TableBody>
                              {
                                itemPurchaseView2.itemsQtyArray.filter((row) => parseFloat(row.newItemOut) > 0 || Boolean(row.newDescription && String(row.newDescription).trim() !== '')).map((row, i) => (
                                  <TableRow key={row.idRow}>
                                    {
                                      Boolean(row.newDescription && String(row.newDescription).trim() !== '' && (!row.itemName || (typeof row.itemName === 'string' ? row.itemName.trim() === '' : !row.itemName._id && !row.itemName.itemName))) ?
                                        <TableCell colSpan={4} align="center" sx={{ fontWeight: 'bold' }}>{row.newDescription}</TableCell>
                                        :
                                        <>
                                          <TableCell sx={id === row.itemName?._id ? { backgroundColor: '#202a5a', color: 'white' } : null}>{i + 1}</TableCell>
                                          <TableCell sx={id === row.itemName?._id ? { backgroundColor: '#202a5a', color: 'white' } : null}>{row.itemName?.itemName}</TableCell>
                                          <TableCell sx={id === row.itemName?._id ? { backgroundColor: '#202a5a', color: 'white' } : null}>{row.itemDescription}</TableCell>
                                          <TableCell sx={id === row.itemName?._id ? { backgroundColor: '#202a5a', color: 'white' } : null}>{row.newItemOut}</TableCell>
                                        </>
                                    }

                                  </TableRow>
                                ))
                              }
                            </TableBody>
                          </Table>
                        </TableContainer>
                      </Box>
                    </Grid>
                  </Grid>
                </Grid>
              </div>
              : null
          }

        </Box>
      </Modal>

      {/* Transfer Item Modal */}
      <Modal disableEnforceFocus disableRestoreFocus
        open={openTransferModal}
        onClose={() => setOpenTransferModal(false)}
        aria-labelledby="transfer-modal-title"
        aria-describedby="transfer-modal-description"
      >
        <Box sx={{ ...style, width: 480, borderRadius: '8px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '15px' }}>
            <Typography id="transfer-modal-title" variant="h6" component="h2" sx={{ fontWeight: 'bold', color: '#202a5a', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <SwapHorizIcon /> Transfer Item Between Branches
            </Typography>
            <IconButton onClick={() => setOpenTransferModal(false)} size="small">
              <Close style={{ color: '#202a5a' }} />
            </IconButton>
          </div>

          <form onSubmit={handleExecuteTransfer}>
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <Box sx={{ p: 1.5, bgcolor: '#f0f4f8', borderRadius: '6px', mb: 1 }}>
                  <Typography variant="body2" sx={{ color: 'gray' }}>
                    Item: <strong style={{ color: '#202a5a' }}>{item[0]?.itemName}</strong>
                  </Typography>
                  <Typography variant="body2" sx={{ color: 'gray' }}>
                    Current Branch: <strong style={{ color: '#202a5a' }}>{item[0]?.branchId || 'HQ'}</strong> | Available Stock: <strong style={{ color: '#2e7d32' }}>{stock}</strong>
                  </Typography>
                </Box>
              </Grid>

              <Grid item xs={12}>
                <FormControl fullWidth size="small" required>
                  <InputLabel id="dest-branch-label">Destination Branch</InputLabel>
                  <Select
                    labelId="dest-branch-label"
                    value={transferToBranch}
                    label="Destination Branch"
                    onChange={(e) => setTransferToBranch(e.target.value)}
                  >
                    {availableBranches
                      .filter(b => b.branchId !== (item[0]?.branchId || 'HQ'))
                      .map((b) => (
                        <MenuItem key={b.branchId} value={b.branchId}>
                          {b.branchName || b.branchId} ({b.branchId})
                        </MenuItem>
                      ))}
                  </Select>
                </FormControl>
              </Grid>

              <Grid item xs={12}>
                <TextField
                  fullWidth
                  size="small"
                  type="number"
                  label="Quantity to Transfer"
                  value={transferQuantity}
                  onChange={(e) => setTransferQuantity(e.target.value)}
                  inputProps={{ min: 1, max: stock, step: "any" }}
                  helperText={`Maximum transferable: ${stock}`}
                  required
                />
              </Grid>

              <Grid item xs={12}>
                <TextField
                  fullWidth
                  size="small"
                  multiline
                  rows={2}
                  label="Transfer Reason / Reference"
                  value={transferReason}
                  onChange={(e) => setTransferReason(e.target.value)}
                  placeholder="e.g. Replenish Lubumbashi Branch stock"
                />
              </Grid>

              <Grid item xs={12} sx={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', mt: 1 }}>
                <Button
                  variant="outlined"
                  onClick={() => setOpenTransferModal(false)}
                  disabled={transferLoading}
                  sx={{ color: 'gray', borderColor: 'gray' }}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="contained"
                  disabled={transferLoading || stock <= 0}
                  sx={{
                    bgcolor: '#202a5a',
                    '&:hover': { bgcolor: '#161e40' }
                  }}
                >
                  {transferLoading ? "Transferring..." : "Confirm Transfer"}
                </Button>
              </Grid>
            </Grid>
          </form>
        </Box>
      </Modal>
    </>
  )
}

export default ItemInformationVIew

