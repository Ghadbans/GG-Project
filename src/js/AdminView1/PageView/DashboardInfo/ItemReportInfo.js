import PrintHeader from '../../../component/PrintHeader';
import PrintFooter from '../../../component/PrintFooter';
import React, { useEffect, useState, useRef } from 'react'
import SidebarDash from '../../../component/SidebarDash';
import '../../view.css'
import '../Chartview.css'
import SearchIcon from '@mui/icons-material/Search';
import AccountCircleIcon from '@mui/icons-material/AccountCircle';
import NotificationsNoneIcon from '@mui/icons-material/NotificationsNone';
import { TableContainer, Checkbox, Menu, MenuItem, Grid, IconButton, Paper, TextField, FormControl, InputLabel, Select, Typography, Collapse, styled, FormLabel, RadioGroup, FormControlLabel, Radio, Input, OutlinedInput, InputAdornment, Modal, Backdrop, Fade, Box, Autocomplete, Table, TableBody, TableCell, TableRow, TableHead, Tabs, Tab, Button, Card, CardContent } from '@mui/material';
import { Add, KeyboardArrowDownOutlined, KeyboardArrowUp, KeyboardArrowUpOutlined } from '@mui/icons-material';
import EditIcon from '@mui/icons-material/Edit';
import Accordion from '@mui/material/Accordion';
import AccordionSummary from '@mui/material/AccordionSummary';
import AccordionDetails from '@mui/material/AccordionDetails';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import { cachedGet } from '../../../utils/apiCache';
import { ENDPOINT_URL } from '../../../apiConfig';
import { useNavigate, NavLink, Link } from 'react-router-dom'
import Tooltip, { tooltipClasses } from '@mui/material/Tooltip';
import MuiAppBar from '@mui/material/AppBar';
import Toolbar from '@mui/material/Toolbar';
import CssBaseline from '@mui/material/CssBaseline';
import MuiDrawer from '@mui/material/Drawer';
import List from '@mui/material/List';
import Badge from '@mui/material/Badge';
import Divider from '@mui/material/Divider';
import Container from '@mui/material/Container';
import MenuIcon from '@mui/icons-material/Menu';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import NotificationsIcon from '@mui/icons-material/Notifications';
import dayjs from 'dayjs';
import ReactToPrint, { useReactToPrint } from 'react-to-print';
import VisibilityIcon from '@mui/icons-material/Visibility';
import { useDispatch, useSelector } from 'react-redux';
import { logOut, selectCurrentUser, setUser } from '../../../features/auth/authSlice';
import Logout from '../../../component/NetworkLogoutIcon';
import Loader from '../../../component/Loader';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CancelIcon from '@mui/icons-material/Cancel';
import Close from '@mui/icons-material/Close';
import ArrowBack from '@mui/icons-material/ArrowBack';
import MessageAdminView from '../../MessageAdminView';
import NotificationVIewInfo from '../../NotificationVIewInfo';
import Phone from '@mui/icons-material/Phone';
import WebIcon from '@mui/icons-material/Web';
import Email from '@mui/icons-material/Email';
import EmailIcon from '@mui/icons-material/Email';
import PhoneIcon from '@mui/icons-material/Phone';
import Image from '../../../img/images.png'
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import { TabContext, TabList, TabPanel } from '@mui/lab';

import { DatePicker, LocalizationProvider } from '@mui/x-date-pickers';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { DemoContainer } from '@mui/x-date-pickers/internals/demo';
import LocalPrintshop from '@mui/icons-material/LocalPrintshop';
import { PieChart } from '@mui/x-charts';
import ExcelJS from 'exceljs';
import { saveAs } from 'file-saver';
import { Explicit } from '@mui/icons-material';

const PrintTooltip = styled(({ className, ...props }) => (
  <Tooltip {...props} classes={{ popper: className }} />
))(({ theme }) => ({
  [`& .${tooltipClasses.tooltip}`]: {
    backgroundColor: 'white',
    color: 'black',
    boxShadow: theme.shadows[1],
    fontSize: 11,
  },
}));

function ItemReportInfo({ onMonth, onItem }) {
  const [infoOptions, setInfoOptions] = useState('');
  const [search2, setSearch2] = useState('');
  const [itemCategory, setItemCategory] = useState("");
  const [fromDate, setFromDate] = useState(() => {
    const date = new Date()
    return date
  });
  const [endDate, setEndDate] = useState(() => {
    const date = new Date()
    return date
  });
  const handleSearch2 = (e) => {
    const value = e.target.value
    setSearch2(value)
  }
  const [item, setItem] = useState([])
  const [notification, setNotification] = useState([]);
  const [itemReturn, setItemReturn] = useState([]);
  const [itemOut, setItemOut] = useState([]);
  useEffect(() => {
    const fetchComment = async () => {
      try {
        const resNotification = await cachedGet(`${ENDPOINT_URL}/notification`);
        const fetchData = resNotification.data?.data?.filter((item) => item.person && item.person.endsWith(' Created'));
        setNotification(fetchData || []);
      } catch (error) {
        console.error('Error fetching data:', error);
      }
    };
    fetchComment();
  }, []);

  useEffect(() => {
    if (onMonth) {
      setInfoOptions(onMonth);
      setItem((onItem || []).filter(row => String(row.typeItem || '').trim().toLowerCase() === 'goods').map((row) => {
        const relatedInvoice = notification.find((item) => item.idInfo === row._id)
        return ({
          ...row,
          CreatedDate: row.Creates !== undefined ? row.Creates.dateComment : dayjs(relatedInvoice?.dateNotification).format('DD/MM/YYYY'),
          Person: row.Creates !== undefined ? row.Creates.person : relatedInvoice?.person,
        })
      }));
    }
  }, [onMonth, onItem, notification]);



  const [FilterItem, setFilterItem] = useState([])
  useEffect(() => {
    if (infoOptions === 'Category') {
      setFilterItem(itemCategory !== "" ? item.filter((row) => String(row.itemCategory || '').toLowerCase().includes(itemCategory.toLowerCase())) : item);
    } else if (infoOptions === 'Out of Stock') {
      setFilterItem(item?.filter((row) => row.itemQuantity <= 0));
    } else if (infoOptions === 'Added Today') {
      const date = new Date()
      const today = dayjs(date).format('DD/MM/YYYY');
      setFilterItem(item?.filter((row) => row.CreatedDate === today));
    }
  }, [infoOptions, item, itemCategory]);

  const handleChangeSelected = (e) => {
    setInfoOptions(e.target.value);
  }
  const newArray = search2 !== '' ? FilterItem.filter((row) =>
    (row.itemName ? String(row.itemName).toLowerCase().includes(search2.toLowerCase()) : false) ||
    (row.itemStore ? String(row.itemStore).toLowerCase().includes(search2.toLowerCase()) : false) ||
    (row.itemBrand ? String(row.itemBrand).toLowerCase().includes(search2.toLowerCase()) : false) ||
    (row.itemDescription ? String(row.itemDescription).toLowerCase().includes(search2.toLowerCase()) : false) ||
    (row.itemManufacturer ? String(row.itemManufacturer).toLowerCase().includes(search2.toLowerCase()) : false)
  ) : FilterItem

  const componentRef = useRef();
  const handlePrint = useReactToPrint({
    content: () => componentRef.current,
    pageStyle: `@page { size: A4 portrait; margin: 8mm 10mm 10mm 10mm; } @media print { body { -webkit-print-color-adjust: exact; print-color-adjust: exact; } }`,
  });

  const exportToExcel = async () => {
    const workbook = new ExcelJS.Workbook();
    const workSheet = workbook.addWorksheet('Inventory Items');
    workSheet.columns = [
      { header: "UPC / Item Code", key: 'code', width: 20 },
      { header: "Item Name", key: 'name', width: 25 },
      { header: "Brand", key: 'brand', width: 20 },
      { header: "Description", key: 'description', width: 30 },
      { header: "Category", key: 'category', width: 20 },
      { header: "Stock Quantity", key: 'stock', width: 18 },
    ];

    newArray.forEach(row => {
      workSheet.addRow({
        code: row.itemUpc ? `${row.itemUpc.newCode}-${row.itemUpc.itemNumber}` : 'N/A',
        name: row.itemName || '',
        brand: row.itemBrand || '',
        description: row.itemDescription || '',
        category: row.itemCategory || '',
        stock: Number(row.itemQuantity || 0)
      });
    });

    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], { type: 'application/octet-stream' });
    saveAs(blob, 'Inventory_Items_Report.xlsx');
  };

  return (
    <div>
      <section style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '20px', flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px', flexWrap: 'wrap' }}>
          <FormControl sx={{ width: '200px' }}>
            <InputLabel id="Options">Options</InputLabel>
            <Select
              id="infoOptions"
              value={infoOptions}
              onChange={(e) => handleChangeSelected(e)}
              name="infoOptions"
              label="Options"
            >
              <MenuItem value="Category">Category</MenuItem>
              <MenuItem value="Out of Stock">Out of Stock</MenuItem>
              <MenuItem value="Item Value">Item Value</MenuItem>
              <MenuItem value="Added Today">Added Today</MenuItem>
            </Select>
          </FormControl>
          {
            infoOptions === 'Category' && (
              <FormControl sx={{ width: '250px' }}>
                <InputLabel id="unit">Category</InputLabel>
                <Select
                  required
                  id="itemCategory"
                  value={itemCategory}
                  onChange={(e) => setItemCategory(e.target.value)}
                  name="itemCategory"
                  label="Category"
                >
                  <MenuItem value="HA">HA (HA)</MenuItem>
                  <MenuItem value="ELECTRICITY">ELECTRICITY (EL)</MenuItem>
                  <MenuItem value="SOLAR SYSTEM">SOLAR SYSTEM (SS)</MenuItem>
                  <MenuItem value="IT">IT (IT)</MenuItem>
                  <MenuItem value="PLUMBING">PLUMBING (PL)</MenuItem>
                  <MenuItem value="ELECTRONIC">ELECTRONIC (ELN)</MenuItem>
                  <MenuItem value="FENCE ELECTRIC">FENCE ELECTRIC (FE)</MenuItem>
                  <MenuItem value="ACCESSORY">ACCESSORY (ACC)</MenuItem>
                  <MenuItem value="WELDING">WELDING (WLN)</MenuItem>
                  <MenuItem value="GENERATOR">GENERATOR (GA)</MenuItem>
                  <MenuItem value="TOOLS">TOOLS (TL)</MenuItem>
                  <MenuItem value="CONSTRUCTION">CONSTRUCTION (CTN)</MenuItem>
                  <MenuItem value="OTHERS">OTHERS (OT)</MenuItem>
                  <MenuItem value="">All</MenuItem>
                </Select>
              </FormControl>
            )
          }
        </div>
        <section style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
          <PrintTooltip title="Export to Excel">
            <IconButton onClick={exportToExcel}>
              <Explicit />
            </IconButton>
          </PrintTooltip>
          <PrintTooltip title="Print">
            <IconButton onClick={handlePrint}>
              <LocalPrintshop />
            </IconButton>
          </PrintTooltip>
        </section>
      </section>
      <br />
      <Box sx={{ padding: '20px' }} component={Paper}>
        <div ref={componentRef} style={{ padding: '20px' }}>
          <PrintHeader branchId={typeof row !== "undefined" ? row?.branchId : typeof data !== "undefined" ? data?.branchId : ""} />
          <hr /><p className='invoicehr'></p>
          <article>
            <section style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '20px', marginBottom: '15px' }}>
              <Typography variant="h6" sx={{ color: '#093170', fontWeight: 'bold', fontSize: '16px' }}>
                Inventory Items Summary ({infoOptions})
              </Typography>
              <TextField
                size="small"
                label="Search Item"
                id="search2"
                value={search2}
                onChange={handleSearch2}
                sx={{ width: '280px' }}
              />
            </section>
            <TableContainer >
              <Table aria-label="collapsible table">
                <TableHead>
                  <TableRow>
                    <TableCell>#</TableCell>
                    <TableCell align="left">itemName</TableCell>
                    <TableCell align="left">itemBrand</TableCell>
                    <TableCell align="left">itemDescription</TableCell>
                    <TableCell align="right">Stock</TableCell>
                  </TableRow>
                </TableHead>

                <TableBody>
                  {
                    newArray.map((row) => (
                      <TableRow key={row._id}>
                        <TableCell>{row.itemUpc ? `${row.itemUpc.newCode}-${row.itemUpc.itemNumber}` : 'N/A'}</TableCell>
                        <TableCell align="left">{row.itemName || 'N/A'}</TableCell>
                        <TableCell align="left">{row.itemBrand || ''}</TableCell>
                        <TableCell align="left">{row.itemDescription || ''}</TableCell>
                        <TableCell align="right">{Number(row.itemQuantity || 0).toLocaleString()}</TableCell>
                      </TableRow>
                    ))
                  }
                </TableBody>
              </Table>
            </TableContainer>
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
    </div>
  )
}

export default ItemReportInfo
