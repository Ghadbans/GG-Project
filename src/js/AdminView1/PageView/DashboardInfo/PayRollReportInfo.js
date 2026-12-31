import PrintHeader from '../../../component/PrintHeader';
import PrintFooter from '../../../component/PrintFooter';
import React, { useEffect, useState, useRef } from 'react'
import SidebarDash from '../../../component/SidebarDash';
import '../../view.css'
import '../Chartview.css'
import SearchIcon from '@mui/icons-material/Search';
import AccountCircleIcon from '@mui/icons-material/AccountCircle';
import NotificationsNoneIcon from '@mui/icons-material/NotificationsNone';
import { TableContainer, Checkbox, Menu, MenuItem, Grid, IconButton, Paper, TextField, FormControl, InputLabel, Select, Typography, styled, FormLabel, RadioGroup, FormControlLabel, Radio, Input, OutlinedInput, InputAdornment, Modal, Backdrop, Fade, Box, Autocomplete, Table, TableBody, TableCell, TableRow, TableHead, Tabs, Tab, Button, Card, CardContent } from '@mui/material'
import EditIcon from '@mui/icons-material/Edit';
import Accordion from '@mui/material/Accordion';
import AccordionSummary from '@mui/material/AccordionSummary';
import AccordionDetails from '@mui/material/AccordionDetails';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { useParams } from 'react-router-dom';
import axios from 'axios';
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
import ExcelJS from 'exceljs'
import { saveAs } from 'file-saver';
import { Explicit } from '@mui/icons-material';
import { computeGrossPayrollUSD, computePayrollCashOutUSD } from '../../../utils/canonicalFinanceUtils';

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

function PayRollReportInfo({ onMonth, onPayRoll, selectedYear, onPeriodModeChange }) {
  const [month, setMonth] = useState('');
  const [selectOptions, setSelectOptions] = useState('');
  const [statusInfos, setStatusInfos] = useState('');
  const [startDate, setStartDate] = useState(() => {
    return new Date()
  });
  const transactionYears = new Date(startDate).getFullYear()
  const [fromDate, setFromDate] = useState(() => {
    const date = new Date()
    return date
  });
  const [endDate, setEndDate] = useState(() => {
    const date = new Date()
    return date
  });
  useEffect(() => {
    const cleanMonth = onMonth && String(onMonth).trim().toLowerCase() !== 'all' ? onMonth : '';
    if (cleanMonth) {
      setMonth(cleanMonth);
      setSelectOptions('Month');
      if (selectedYear) setStartDate(new Date(dayjs(selectedYear).format('YYYY'), 0, 1));
    } else if (selectedYear) {
      setMonth('');
      setSelectOptions('Year');
      setStartDate(new Date(dayjs(selectedYear).format('YYYY'), 0, 1));
    } else {
      setMonth('');
      setSelectOptions('All');
    }
  }, [onMonth, selectedYear]);

  useEffect(() => {
    if (typeof onPeriodModeChange === 'function' && selectOptions) {
      onPeriodModeChange(selectOptions);
    }
  }, [selectOptions, onPeriodModeChange]);

  {/** All Start */ }
  const payment = [];

  const payRoll = (onPayRoll || []).filter((row) => {
    if (statusInfos === '') return true;
    if (statusInfos === 'Paid') return row.status === 'Paid';
    if (statusInfos === 'UnPaid') return row.status === 'UnPaid';
    return true;
  });

  const itemPurchase = [];
  const expenses = [];
  {/** All End */ }
  {/** Month Filter Start */ }
  const [filterMonthPayment, setFilterMonthPayment] = useState([]);
  const [filterMonthPayRoll, setFilterMonthPayRoll] = useState([]);
  const [filterMonthItemPurchase, setFilterMonthItemPurchase] = useState([]);
  const [filterMonthExpenses, setFilterMonthExpenses] = useState([]);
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


  useEffect(() => {
    if (selectOptions === 'Month') {
      setFilterMonthPayRoll(payRoll?.filter((row) => dayjs(row.month).format('MMMM') === month && dayjs(row.month).format('YYYY') === dayjs(startDate).format('YYYY')))
    } else if (selectOptions === 'Year') {
      setFilterMonthPayRoll(payRoll?.filter((row) => dayjs(row.month).format('YYYY') === dayjs(startDate).format('YYYY')))
    }
    else if (selectOptions === 'Custom') {
      const start = dayjs(fromDate).startOf('day');
      const end = dayjs(endDate).endOf('day');
      const isBetween = (date) => {
        const d = dayjs(date);
        return (d.isAfter(start) || d.isSame(start)) && (d.isBefore(end) || d.isSame(end));
      };
      setFilterMonthPayRoll(payRoll?.filter((row) => isBetween(row.month)))
    }
    else if (selectOptions === 'All') {
      setFilterMonthPayRoll(payRoll)
    }
  }, [selectOptions, month, startDate, fromDate, endDate, payRoll])
  {/** Month Filter End */ }


  const monthArray = []

  filterMonthPayment.forEach(row => {
    monthArray.push({
      type: 'Payment',
      date: row.paymentDate,
      number: row.paymentNumber,
      numberArray: row.TotalAmount !== null ? row.TotalAmount : [],
      defect: row.modes,
      payment: row.amount,
      status: '',
      credit: row.remaining
    })
  })
  filterMonthPayRoll.forEach(row => {
    const empName = typeof row.employeeName === 'string'
      ? row.employeeName
      : (row.employeeName?.name || row.employeeName?.employeeName || 'Employee');
    const grossUSD = computeGrossPayrollUSD(row, 2800);
    monthArray.push({
      type: 'Pay Slip',
      month: row.month,
      date: row.payDate || row.month,
      number: row.payNumber,
      description: 'Gross Earned Payroll For ' + empName,
      amount: grossUSD,
      cashOut: computePayrollCashOutUSD(row, 2800),
    })
  })
  filterMonthItemPurchase.forEach(row => {
    monthArray.push({
      type: 'Item Purchase',
      date: row.itemPurchaseDate,
      number: row.itemPurchaseNumber,
      reason: row.reason,
      description: (row.projectName && typeof row.projectName === 'object' ? (row.projectName.name || row.projectName.projectName || '') : (typeof row.projectName === 'string' ? row.projectName : (row.description || ''))),
      amount: row.amount,
    })
  })
  filterMonthExpenses.forEach(row => {
    monthArray.push({
      type: 'Expenses',
      date: row.expenseDate,
      number: row.expenseNumber,
      reason: (row.expenseCategory?.expensesCategory || row.expenseCategory || '') + ' For ' + row.accountName,
      description: (row.accountNameInfo?.name || (typeof row.accountNameInfo === 'string' ? row.accountNameInfo : '') || row.description || ''),
      amount: row.total,
    })
  })
  const [TotalExpenses, setTotalExpenses] = useState(0);
  const [TotalDExpenses, setTotalDExpenses] = useState(0);
  const [TotalItemPurchase, setTotalItemPurchase] = useState(0);
  const [TotalPayRoll, setTotalPayRoll] = useState(0);
  const [TotalPayment, setTotalPayment] = useState(0);
  const [TotalRevenue, setTotalRevenue] = useState(0);

  const handleChangeSelected = (e) => {
    setSelectOptions(e.target.value)
    setMonth('');
  }

  useEffect(() => {
    const TPayment = filterMonthPayment.length > 0 ? filterMonthPayment.reduce((sum, row) => sum + (Number(row.amount) || 0), 0) : 0
    // Rule 253: Match Dashboard Payroll Expenses (OpEx) using canonical computeGrossPayrollUSD (FC -> USD via effRate, never NaN)
    const TPayRoll = filterMonthPayRoll.length > 0 ? filterMonthPayRoll.reduce((sum, row) => sum + computeGrossPayrollUSD(row, 2800), 0) : 0
    const TPayExpenses = filterMonthExpenses.length > 0 ? filterMonthExpenses.reduce((sum, row) => sum + (Number(row.total) || 0), 0) : 0
    const TPayItemPurchase = filterMonthItemPurchase.length > 0 ? filterMonthItemPurchase.reduce((sum, row) => sum + (Number(row.amount) || 0), 0) : 0
    const Gain = TPayment - (Number(TPayRoll) + Number(TPayExpenses) + Number(TPayItemPurchase))
    setTotalPayment(TPayment);
    setTotalDExpenses(TPayExpenses);
    setTotalPayRoll(TPayRoll);
    setTotalItemPurchase(TPayItemPurchase);
    setTotalExpenses(Number(TPayRoll) + Number(TPayExpenses) + Number(TPayItemPurchase))
    setTotalRevenue(Gain)
  }, [filterMonthPayment, filterMonthPayRoll, filterMonthExpenses, filterMonthItemPurchase]);

  const componentRef = useRef();
  const handlePrint = useReactToPrint({
    content: () => componentRef.current,
    pageStyle: `@page { size: A4 portrait; margin: 8mm 10mm 10mm 10mm; } @media print { body { -webkit-print-color-adjust: exact; print-color-adjust: exact; } }`,
  });

  const data = [
    { label: 'Total DailyExpenses', value: TotalDExpenses },
    { label: 'Total ItemPurchase', value: TotalItemPurchase },
    { label: 'Total PayRol', value: TotalPayRoll },
    { label: 'Total Payment', value: TotalPayment },
    { label: 'Total Expenses', value: TotalExpenses },
    { label: 'Revenue', value: TotalRevenue },
  ];
  const palette = ['yellow', '#643047', 'orange', 'blue', 'red', 'green'];
  let amount3 = 0;
  const PayRoll = monthArray?.sort((a, b) => new Date(a.date) - new Date(b.date)).map((row) => {
    if (row.type === 'Pay Slip') {
      amount3 += parseFloat(row.amount)
    }
    return ({
      ...row,
      date: dayjs(row.date).format('DD/MM/YYYY'),
      Details: row.type === 'Pay Slip' ? (row.description + ' REf PAY-' + row.number) : '',
      balance: `$${amount3.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`,
      amount: row.type !== 'Payment' ? `${(parseFloat(row.amount) || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}` : '',
    })
  }
  )

  const exportToExcel = async () => {
    const workbook = new ExcelJS.Workbook();
    const workSheet = workbook.addWorksheet('Sheet1');
    workSheet.columns = [
      {
        header: "Date", key: 'date', width: 20
      },
      {
        header: "Type", key: 'type', width: 20
      },
      {
        header: "Detail", key: 'Details', width: 20
      },
      {
        header: "Amount", key: 'amount', width: 20
      },
      {
        header: "Total PayRoll", key: 'balance', width: 20
      },
    ];

    PayRoll.forEach(item => {
      workSheet.addRow(item)
    });
    const buffer = await workbook.xlsx.writeBuffer();
    const bold = new Blob([buffer], { type: 'application/octet-stream' });
    saveAs(bold, 'PayRoll.xlsx')
  }

  let amount2 = 0;

  const allStandingRow = monthArray?.sort((a, b) => new Date(a.date) - new Date(b.date)).map((row, i) => {
    if (row.type === 'Pay Slip') {
      amount2 += parseFloat(row.amount)
    }
    return (
      <tr key={i}>
        <td style={{ textAlign: 'left', borderBottom: '1px solid #DDD' }}>{dayjs(row.date).format('DD/MM/YYYY')}</td>
        <td style={{ textAlign: 'left', borderBottom: '1px solid #DDD' }}>{row.type}</td>
        <td style={{ textAlign: 'left', borderBottom: '1px solid #DDD' }}>
          <span>{row.type === 'Pay Slip' && (row.description + ' REf PAY-' + row.number)}</span>
          <span>{row.type === 'Expenses' && ('Ref D-' + row.number + ' / ' + row.reason + ' / ' + row.description)}</span>
          <span>{row.type === 'Item Purchase' && ('Ref IP-' + row.number + ' / ' + row.reason + ' / ' + row.description)}</span>
          <span>{row.type === 'Payment' && row.numberArray.length === 0 && row.credit > 0 && ('PAY-' + row.number + ' $' + row.credit + ' In Advanced Payment (Credit) ')}</span>
          <span>{row.type === 'Payment' && row.numberArray.length > 0 && ('PAY-' + row.number + ' $' + row.payment + ' for payment of ' + row.numberArray?.map((row2) => 'INV-' + row2.Ref) + ' / Mode: ' + row.defect)}</span>
        </td>
        <td style={{ textAlign: 'left', borderBottom: '1px solid #DDD' }}>{row.type !== 'Payment' ? `${(parseFloat(row.amount) || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}` : ''}</td>
        <td style={{ textAlign: 'left', borderBottom: '1px solid #DDD' }}>{row.type === 'Payment' ? `${(parseFloat(row.payment) || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}` : ''}</td>
        <td style={{ textAlign: 'left', borderBottom: '1px solid #DDD' }}>{`$${amount2.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`}</td>
      </tr>
    )
  })

  return (
    <div>
      <section style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <FormControl sx={{ width: '200px' }}>
          <InputLabel id="select">select</InputLabel>
          <Select
            id="selectOptions"
            value={selectOptions}
            onChange={(e) => handleChangeSelected(e)}
            name="selectOptions"
            label="select"
          >
            <MenuItem value="Year">Year</MenuItem>
            <MenuItem value="Month">Month</MenuItem>
            <MenuItem value="Custom">Custom</MenuItem>
            <MenuItem value="All">All</MenuItem>
          </Select>
        </FormControl>
        {
          selectOptions === "Month" && (
            <FormControl sx={{ width: '200px' }}>
              <InputLabel id="month">month</InputLabel>
              <Select
                id="month"
                value={month}
                onChange={(e) => setMonth(e.target.value)}
                name="month"
                label="month"
              >
                <MenuItem value="January">January</MenuItem>
                <MenuItem value="February">February</MenuItem>
                <MenuItem value="March">March</MenuItem>
                <MenuItem value="April">April</MenuItem>
                <MenuItem value="May">May</MenuItem>
                <MenuItem value="June">June</MenuItem>
                <MenuItem value="July">July</MenuItem>
                <MenuItem value="August">August</MenuItem>
                <MenuItem value="September">September</MenuItem>
                <MenuItem value="October">October</MenuItem>
                <MenuItem value="November">November</MenuItem>
                <MenuItem value="December">December</MenuItem>
              </Select>
            </FormControl>
          )
        }
        {
          selectOptions === 'Year' && (
            <LocalizationProvider dateAdapter={AdapterDayjs}>
              <DemoContainer components={['DatePicker', 'DatePicker']}>
                <DatePicker
                  required
                  name='startDate'
                  value={dayjs(startDate)}
                  onChange={(date) => setStartDate(date)}
                  format='YYYY'
                  label={'"year"'} views={['year']}
                />
              </DemoContainer>
            </LocalizationProvider>
          )
        }
        {
          selectOptions === 'Custom' && (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '20px' }}>
              <LocalizationProvider dateAdapter={AdapterDayjs}>
                <DemoContainer components={['DatePicker', 'DatePicker']}>
                  <DatePicker
                    required
                    name='fromDate'
                    label='From Date'
                    value={dayjs(fromDate)}
                    onChange={(date) => setFromDate(date)}
                    format='DD/MM/YYYY'
                  />
                </DemoContainer>
              </LocalizationProvider>
              <LocalizationProvider dateAdapter={AdapterDayjs}>
                <DemoContainer components={['DatePicker', 'DatePicker']}>
                  <DatePicker
                    required
                    name='endDate'
                    label='To Date'
                    value={dayjs(endDate)}
                    onChange={(date) => setEndDate(date)}
                    format='DD/MM/YYYY'
                  />
                </DemoContainer>
              </LocalizationProvider>
            </div>
          )
        }
        <FormControl sx={{ width: '200px' }}>
          <InputLabel id="select Status">select Status</InputLabel>
          <Select
            id="statusInfos"
            value={statusInfos}
            onChange={(e) => setStatusInfos(e.target.value)}
            name="statusInfos"
            label="select Status"
          >
            <MenuItem value="Paid">Paid</MenuItem>
            <MenuItem value="UnPaid">UnPaid</MenuItem>
            <MenuItem value="">All</MenuItem>
          </Select>
        </FormControl>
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
      <Box hidden>
        <table ref={componentRef} className='invoicedetails'>
          <thead>
            <tr>
              <th></th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th style={{ borderBottom: '1px solid black' }}>
                <div className='invoiceTest'>
                  <PrintHeader branchId={typeof row !== "undefined" ? row?.branchId : ""} />
                </div>
              </th>
            </tr>
          </tbody>
          <tbody>
            <tr>
              <td>
                <div>
                  <p className='invoicehr'></p>
                  <div className='content' style={{ marginBottom: '20px', position: 'relative' }}>
                    <section style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px' }}>
                      <address style={{ position: 'relative', lineHeight: 1.35, width: '60%' }}>

                      </address>

                      <table className="firstTable" style={{ minWidth: '360px', fontSize: '13px', borderCollapse: 'collapse', border: '1px solid #cbd5e1', borderRadius: '6px', overflow: 'hidden', boxShadow: '0 2px 4px rgba(0,0,0,0.05)', marginBottom: '15px', pageBreakInside: 'auto' }}>
                        <thead>
                          <tr>
                            <th colSpan={2} style={{ backgroundColor: '#093170', color: '#ffffff', padding: '9px 14px', fontSize: '13.5px', fontWeight: 'bold', textAlign: 'left', letterSpacing: '0.3px' }}>Statement of Accounts - Payroll</th>
                          </tr>
                        </thead>
                        <tbody>
                          <tr>
                            <td colSpan={2} style={{ backgroundColor: '#f8fafc', color: '#475569', padding: '7px 14px', fontSize: '12px', fontWeight: 600, borderBottom: '1px solid #e2e8f0', textAlign: 'right' }}>
                              {
                                selectOptions === 'Year' && (<span>
                                  {dayjs(new Date(transactionYears, 0, 1)).format('DD/MM/YYYY')} To {dayjs(new Date(transactionYears, 11, 31)).format('DD/MM/YYYY')}
                                </span>)
                              }
                              {
                                selectOptions === 'Custom' && (<span>
                                  {dayjs(fromDate).format('DD/MM/YYYY')} To {dayjs(endDate).format('DD/MM/YYYY')}
                                </span>)
                              }
                              {
                                selectOptions === 'All' && (<span>
                                  All Transactions
                                </span>)
                              }
                              {
                                selectOptions === 'Month' && (<span>
                                  For {month}
                                </span>)
                              }
                            </td>
                          </tr>
                        </tbody>
                        <tbody>
                          <tr>
                            <td colSpan={2} style={{ backgroundColor: '#e8f7fe', color: '#0369a1', padding: '7px 14px', fontSize: '12.5px', fontWeight: 'bold', borderBottom: '1px solid #bae6fd', textAlign: 'left' }}>PayRoll Summary</td>
                          </tr>
                          <tr>
                            <td style={{ backgroundColor: 'white', padding: '7px 14px', borderBottom: '1px solid #f1f5f9', textAlign: 'left' }}><span style={{ fontWeight: 500, color: '#334155' }}>Total PayRoll</span></td>
                            <td style={{ backgroundColor: 'white', padding: '7px 14px', borderBottom: '1px solid #f1f5f9', textAlign: 'right' }}><span style={{ fontWeight: 700, color: '#093170' }}>{`$${(TotalPayRoll || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`}</span></td>
                          </tr>
                          <tr>
                            <td style={{ backgroundColor: 'white', padding: '7px 14px', borderBottom: '1px solid #f1f5f9', textAlign: 'left' }}><span style={{ fontWeight: 500, color: '#334155' }}>Total Item Purchase</span></td>
                            <td style={{ backgroundColor: 'white', padding: '7px 14px', borderBottom: '1px solid #f1f5f9', textAlign: 'right' }}><span style={{ fontWeight: 600, color: '#0f172a' }}>{`$${(TotalItemPurchase || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`}</span></td>
                          </tr>
                          <tr>
                            <td style={{ backgroundColor: 'white', padding: '7px 14px', textAlign: 'left' }}><span style={{ fontWeight: 500, color: '#334155' }}>Total Daily Expenses</span></td>
                            <td style={{ backgroundColor: 'white', padding: '7px 14px', textAlign: 'right' }}><span style={{ fontWeight: 600, color: '#0f172a' }}>{`$${(TotalDExpenses || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`}</span></td>
                          </tr>
                        </tbody>
                      </table>
                    </section>
                    <section style={{}}>
                      <table className="secondTable" style={{ fontSize: '70%', marginBottom: '5px', border: '1px solid #DDD', maxHeight: '400px', overflow: 'auto', pageBreakInside: 'auto' }}>
                        <thead>
                          <tr>
                            <th style={{ width: '100px', borderBottom: '1px solid #DDD', backgroundColor: '#e8f7fe' }}>Date</th>
                            <th style={{ width: '150px', borderBottom: '1px solid #DDD', backgroundColor: '#e8f7fe' }} align="left">Transaction</th>
                            <th style={{ width: '400px', borderBottom: '1px solid #DDD', backgroundColor: '#e8f7fe' }} align="left">Details</th>
                            <th style={{ width: '100px', borderBottom: '1px solid #DDD', backgroundColor: '#e8f7fe' }} align="left">Amount</th>
                            <th style={{ width: '100px', borderBottom: '1px solid #DDD', backgroundColor: '#e8f7fe' }} align="left">Payments</th>
                            <th style={{ width: '150px', borderBottom: '1px solid #DDD', backgroundColor: '#e8f7fe' }} align="left">Total</th>
                          </tr>
                        </thead>
                        <tbody>
                          {allStandingRow}
                          <tr>
                            <td colSpan={3}></td>
                            <td colSpan={2}>Total PayRoll</td>
                            <td>{`$${amount2.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`}</td>
                          </tr>
                        </tbody>
                      </table>
                    </section>
                  </div>
                </div>
              </td>
            </tr>
          </tbody>
          <tfoot>
            <tr>
              <td>
                <div style={{ position: 'relative', marginTop: '20px' }}>
                  <p hidden>...</p>
                  <p hidden>...</p>
                  <br />
                  <PrintFooter branchId={typeof row !== "undefined" ? row?.branchId : typeof data !== "undefined" ? data?.branchId : ""} />

                </div>
              </td>
            </tr>
          </tfoot>
        </table>
      </Box>
      <Box sx={{ padding: '20px' }} component={Paper}>
        <div style={{ padding: '20px' }}>
          <PrintHeader branchId={typeof row !== "undefined" ? row?.branchId : typeof data !== "undefined" ? data?.branchId : ""} />
          <hr /><p className='invoicehr'></p>
          <article>
            <section style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginTop: '25px', marginBottom: '15px' }}>
              <address style={{ position: 'relative', lineHeight: 1.35, width: '50%' }}>

              </address>
              <table className="firstTable" style={{ minWidth: '360px', fontSize: '13px', borderCollapse: 'collapse', border: '1px solid #cbd5e1', borderRadius: '6px', overflow: 'hidden', boxShadow: '0 2px 4px rgba(0,0,0,0.05)', marginBottom: '15px', pageBreakInside: 'auto' }}>
                <thead>
                  <tr>
                    <th colSpan={2} style={{ backgroundColor: '#093170', color: '#ffffff', padding: '9px 14px', fontSize: '13.5px', fontWeight: 'bold', textAlign: 'left', letterSpacing: '0.3px' }}>Statement of Accounts - Payroll</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td colSpan={2} style={{ backgroundColor: '#f8fafc', color: '#475569', padding: '7px 14px', fontSize: '12px', fontWeight: 600, borderBottom: '1px solid #e2e8f0', textAlign: 'right' }}>
                      {
                        selectOptions === 'Year' && (<span>
                          {dayjs(new Date(transactionYears, 0, 1)).format('DD/MM/YYYY')} To {dayjs(new Date(transactionYears, 11, 31)).format('DD/MM/YYYY')}
                        </span>)
                      }
                      {
                        selectOptions === 'Custom' && (<span>
                          {dayjs(fromDate).format('DD/MM/YYYY')} To {dayjs(endDate).format('DD/MM/YYYY')}
                        </span>)
                      }
                      {
                        selectOptions === 'All' && (<span>
                          All Transactions
                        </span>)
                      }
                      {
                        selectOptions === 'Month' && (<span>
                          For {month}
                        </span>)
                      }
                    </td>
                  </tr>
                </tbody>
                <tbody>
                  <tr>
                    <td colSpan={2} style={{ backgroundColor: '#e8f7fe', color: '#0369a1', padding: '7px 14px', fontSize: '12.5px', fontWeight: 'bold', borderBottom: '1px solid #bae6fd', textAlign: 'left' }}>PayRoll Summary</td>
                  </tr>
                  <tr>
                    <td style={{ backgroundColor: 'white', padding: '7px 14px', borderBottom: '1px solid #f1f5f9', textAlign: 'left' }}><span style={{ fontWeight: 500, color: '#334155' }}>Total PayRoll</span></td>
                    <td style={{ backgroundColor: 'white', padding: '7px 14px', borderBottom: '1px solid #f1f5f9', textAlign: 'right' }}><span style={{ fontWeight: 700, color: '#093170' }}>{`$${(TotalPayRoll || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`}</span></td>
                  </tr>
                  <tr>
                    <td style={{ backgroundColor: 'white', padding: '7px 14px', borderBottom: '1px solid #f1f5f9', textAlign: 'left' }}><span style={{ fontWeight: 500, color: '#334155' }}>Total Item Purchase</span></td>
                    <td style={{ backgroundColor: 'white', padding: '7px 14px', borderBottom: '1px solid #f1f5f9', textAlign: 'right' }}><span style={{ fontWeight: 600, color: '#0f172a' }}>{`$${(TotalItemPurchase || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`}</span></td>
                  </tr>
                  <tr>
                    <td style={{ backgroundColor: 'white', padding: '7px 14px', textAlign: 'left' }}><span style={{ fontWeight: 500, color: '#334155' }}>Total Daily Expenses</span></td>
                    <td style={{ backgroundColor: 'white', padding: '7px 14px', textAlign: 'right' }}><span style={{ fontWeight: 600, color: '#0f172a' }}>{`$${(TotalDExpenses || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`}</span></td>
                  </tr>
                </tbody>
              </table>
            </section>
            <table className="secondTable" style={{ fontSize: '70%', marginBottom: '5px', border: '1px solid #DDD', maxHeight: '400px', overflow: 'auto', pageBreakInside: 'auto' }}>
              <thead>
                <tr>
                  <th style={{ width: '100px', borderBottom: '1px solid #DDD', backgroundColor: '#e8f7fe' }}>Date</th>
                  <th style={{ width: '150px', borderBottom: '1px solid #DDD', backgroundColor: '#e8f7fe' }} align="left">Transaction</th>
                  <th style={{ width: '400px', borderBottom: '1px solid #DDD', backgroundColor: '#e8f7fe' }} align="left">Details</th>
                  <th style={{ width: '100px', borderBottom: '1px solid #DDD', backgroundColor: '#e8f7fe' }} align="left">Amount</th>
                  <th style={{ width: '100px', borderBottom: '1px solid #DDD', backgroundColor: '#e8f7fe' }} align="left">Payments</th>
                  <th style={{ width: '150px', borderBottom: '1px solid #DDD', backgroundColor: '#e8f7fe' }} align="left">Total</th>
                </tr>
              </thead>
              <tbody>
                {allStandingRow}
                <tr>
                  <td colSpan={3}></td>
                  <td colSpan={2}>Total PayRoll</td>
                  <td>{`$${amount2.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`}</td>
                </tr>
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
    </div>
  )
}

export default PayRollReportInfo
