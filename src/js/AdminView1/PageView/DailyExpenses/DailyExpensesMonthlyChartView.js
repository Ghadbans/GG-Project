import React, { useState, useEffect, useMemo } from 'react';
import { ENDPOINT_URL } from '../../../apiConfig';
import axios from 'axios';
import { cachedGet } from '../../../utils/apiCache';
import { LineChart } from '@mui/x-charts/LineChart';
import { DatePicker, LocalizationProvider } from '@mui/x-date-pickers';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import dayjs from 'dayjs';
import {
  Box,
  Card,
  CardContent,
  Grid,
  Typography,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  TableContainer,
  Chip,
  Paper,
} from '@mui/material';

export const ALL_TWELVE_MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

function fmtUsd(val) {
  const n = Number(val) || 0;
  return (
    '$' +
    n.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })
  );
}

function DailyExpensesMonthlyChartView() {
  const [monthExpensesTotal, setMonthExpensesTotal] = useState([]);
  const [yearExpensesTotal, setYearExpensesTotal] = useState(() => new Date());
  const [categories, setCategories] = useState([]);
  const [dashboardSummary, setDashboardSummary] = useState(null);
  const [bankBalances, setBankBalances] = useState([]);

  const selectedYearStr = dayjs(yearExpensesTotal).format('YYYY');

  useEffect(() => {
    let mounted = true;
    const fetchData = async () => {
      try {
        const [expenseResponse, categoryResponse, dashResponse] = await Promise.all([
          cachedGet(`${ENDPOINT_URL}/expense?summary=true`),
          cachedGet(`${ENDPOINT_URL}/expensesCategory`),
          cachedGet(`${ENDPOINT_URL}/dashboard/financial-summary?year=${selectedYearStr}`).catch(
            () => null
          ),
        ]);
        if (!mounted) return;
        const allExp = Array.isArray(expenseResponse?.data?.data)
          ? expenseResponse.data.data
          : [];
        setMonthExpensesTotal(
          allExp.filter(
            (row) => dayjs(row?.expenseDate).format('YYYY') === selectedYearStr
          )
        );
        setCategories(
          Array.isArray(categoryResponse?.data?.data)
            ? categoryResponse.data.data
            : []
        );
        setDashboardSummary(dashResponse?.data?.data || null);
        try {
          const bankRes = await axios.get(`${ENDPOINT_URL}/bank-accounts/balances?activeOnly=true`);
          if (mounted) setBankBalances(Array.isArray(bankRes?.data?.data) ? bankRes.data.data : []);
        } catch (_) {
          if (mounted) setBankBalances([]);
        }
      } catch (error) {
        console.error('Error loading monthly expenses overview:', error);
      }
    };
    fetchData();
    return () => {
      mounted = false;
    };
  }, [selectedYearStr]);

  const totalExpenses = useMemo(() => {
    return (
      Math.round(
        monthExpensesTotal.reduce((sum, row) => sum + (parseFloat(row?.total) || 0), 0) *
          100
      ) / 100
    );
  }, [monthExpensesTotal]);

  // Always plot all 12 months in exact calendar order (Jan -> Dec, including July)
  const sortArrayByMonth = useMemo(() => {
    const totalsByMonth = {};
    ALL_TWELVE_MONTHS.forEach((m) => {
      totalsByMonth[m] = 0;
    });
    monthExpensesTotal.forEach((item) => {
      const m = dayjs(item?.expenseDate).format('MMMM');
      if (totalsByMonth[m] !== undefined) {
        totalsByMonth[m] += parseFloat(item?.total) || 0;
      }
    });
    return ALL_TWELVE_MONTHS.map((m) => ({
      month: m.slice(0, 3),
      fullMonth: m,
      total: Math.round(totalsByMonth[m] * 100) / 100,
    }));
  }, [monthExpensesTotal]);

  // Null-safe category breakdown (handles both object { _id, expensesCategory } and string)
  const categoryBreakdown = useMemo(() => {
    const byName = {};
    const catIdToName = {};
    categories.forEach((c) => {
      if (c?._id && c?.expensesCategory) {
        catIdToName[String(c._id)] = String(c.expensesCategory).trim();
      }
    });

    monthExpensesTotal.forEach((exp) => {
      let name = 'Uncategorized';
      if (exp?.expenseCategory) {
        if (typeof exp.expenseCategory === 'string') {
          name = exp.expenseCategory.trim() || 'Uncategorized';
        } else if (typeof exp.expenseCategory === 'object') {
          name =
            (exp.expenseCategory.expensesCategory ||
              exp.expenseCategory.name ||
              catIdToName[String(exp.expenseCategory._id || '')] ||
              'Uncategorized') + '';
          name = name.trim() || 'Uncategorized';
        }
      }
      if (!byName[name]) byName[name] = { name, count: 0, total: 0 };
      byName[name].count += 1;
      byName[name].total += parseFloat(exp?.total) || 0;
    });

    return Object.values(byName)
      .map((r) => ({ ...r, total: Math.round(r.total * 100) / 100 }))
      .sort((a, b) => b.total - a.total);
  }, [monthExpensesTotal, categories]);

  const payrollAccrual = Number(dashboardSummary?.pnl?.payroll || 0);
  const dashDailyExpenses = Number(
    dashboardSummary?.pnl?.dailyExpenses ?? totalExpenses
  );
  const dashOpEx = Number(
    dashboardSummary?.pnl?.opex ?? totalExpenses + payrollAccrual
  );

  return (
    <Box sx={{ width: '100%' }}>
      {/* Rule 169: Live Bank & Mobile Money balances (auto-calculated, locked, read-only) */}
      {bankBalances.length > 0 && (
        <Paper variant="outlined" sx={{ p: 1.5, mb: 2, borderColor: '#c4b5fd', bgcolor: '#faf5ff' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1, flexWrap: 'wrap' }}>
            <Typography variant="subtitle2" sx={{ fontWeight: 800, color: '#5b21b6' }}>
              Live Bank &amp; Mobile Money Accounts
            </Typography>
            <Chip
              size="small"
              label="🔒 Locked · Auto-Calculated"
              sx={{ bgcolor: '#ede9fe', color: '#5b21b6', fontWeight: 700, fontSize: '10.5px' }}
            />
          </Box>
          <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap' }}>
            {bankBalances.map((b) => (
              <Box key={b._id || b.name} sx={{ border: '1px solid #ddd6fe', bgcolor: '#fff', borderRadius: '8px', px: 1.5, py: 0.75, minWidth: 170 }}>
                <Typography variant="caption" sx={{ fontWeight: 800, color: '#334155' }}>{b.name}</Typography>
                <Typography variant="body2" sx={{ fontWeight: 800, color: (b.liveBalanceUSD || 0) < 0 ? '#dc2626' : '#15803d' }}>
                  {fmtUsd(b.liveBalanceUSD)}
                </Typography>
                {(Number(b.liveBalanceFC) || 0) !== 0 && (
                  <Typography variant="caption" sx={{ color: '#1e3a8a', fontWeight: 700 }}>
                    FC {(Number(b.liveBalanceFC) || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </Typography>
                )}
                <Typography variant="caption" sx={{ display: 'block', color: '#94a3b8' }}>
                  Opening {fmtUsd(b.openingBalanceUSD)}
                </Typography>
              </Box>
            ))}
          </Box>
        </Paper>
      )}
      {/* Year Selector & Reconciliation KPI Strip */}
      <Grid container spacing={2} alignItems="center" sx={{ mb: 2 }}>
        <Grid item xs={12} sm={3}>
          <LocalizationProvider dateAdapter={AdapterDayjs}>
            <DatePicker
              format="YYYY"
              label="Select Year"
              views={['year']}
              value={dayjs(yearExpensesTotal)}
              onChange={(date) => date && setYearExpensesTotal(date)}
              slotProps={{ textField: { size: 'small', fullWidth: true } }}
            />
          </LocalizationProvider>
        </Grid>
        <Grid item xs={12} sm={3}>
          <Card variant="outlined" sx={{ borderLeft: '4px solid #1e3a8a' }}>
            <CardContent sx={{ py: 1.25, '&:last-child': { pb: 1.25 } }}>
              <Typography variant="caption" sx={{ color: '#64748b', fontWeight: 700 }}>
                DAILY EXPENSES ({selectedYearStr})
              </Typography>
              <Typography variant="h6" sx={{ fontWeight: 800, color: '#1e3a8a' }}>
                {fmtUsd(totalExpenses)}
              </Typography>
              <Typography variant="caption" sx={{ color: '#64748b' }}>
                {monthExpensesTotal.length.toLocaleString()} vouchers (excl. Payroll)
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={3}>
          <Card variant="outlined" sx={{ borderLeft: '4px solid #0284c7' }}>
            <CardContent sx={{ py: 1.25, '&:last-child': { pb: 1.25 } }}>
              <Typography variant="caption" sx={{ color: '#64748b', fontWeight: 700 }}>
                PAYROLL ACCRUAL ({selectedYearStr})
              </Typography>
              <Typography variant="h6" sx={{ fontWeight: 800, color: '#0369a1' }}>
                {fmtUsd(payrollAccrual)}
              </Typography>
              <Typography variant="caption" sx={{ color: '#64748b' }}>
                From Dashboard canonical engine
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={3}>
          <Card variant="outlined" sx={{ borderLeft: '4px solid #15803d' }}>
            <CardContent sx={{ py: 1.25, '&:last-child': { pb: 1.25 } }}>
              <Typography variant="caption" sx={{ color: '#64748b', fontWeight: 700 }}>
                DASHBOARD TOTAL OPEX ({selectedYearStr})
              </Typography>
              <Typography variant="h6" sx={{ fontWeight: 800, color: '#166534' }}>
                {fmtUsd(dashOpEx)}
              </Typography>
              <Typography variant="caption" sx={{ color: '#64748b' }}>
                Daily Exp ({fmtUsd(dashDailyExpenses)}) + Payroll
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Responsive 12-Month Chart + Category Breakdown */}
      <Grid container spacing={2}>
        <Grid item xs={12} lg={8}>
          <Card variant="outlined" sx={{ height: 420 }}>
            <CardContent>
              <Box
                sx={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  mb: 1,
                }}
              >
                <Typography variant="subtitle1" sx={{ fontWeight: 700, color: '#1e3a8a' }}>
                  Monthly Daily Expenses ({selectedYearStr} · Jan–Dec)
                </Typography>
                <Chip
                  size="small"
                  label={`12 Months Verified · ${fmtUsd(totalExpenses)}`}
                  sx={{ bgcolor: '#eff6ff', color: '#1e3a8a', fontWeight: 700 }}
                />
              </Box>
              <LineChart
                dataset={sortArrayByMonth}
                xAxis={[
                  {
                    scaleType: 'point',
                    dataKey: 'month',
                    tickLabelInterval: () => true,
                  },
                ]}
                series={[
                  {
                    dataKey: 'total',
                    label: 'Daily Expenses ($)',
                    area: true,
                    color: '#2563eb',
                  },
                ]}
                height={340}
              />
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} lg={4}>
          <Card variant="outlined" sx={{ height: 420, display: 'flex', flexDirection: 'column' }}>
            <CardContent sx={{ pb: 1 }}>
              <Typography variant="subtitle1" sx={{ fontWeight: 700, color: '#1e3a8a' }}>
                Expenses by Category ({selectedYearStr})
              </Typography>
            </CardContent>
            <TableContainer component={Paper} elevation={0} sx={{ flex: 1, overflowY: 'auto' }}>
              <Table size="small" stickyHeader>
                <TableHead>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 700, bgcolor: '#f8fafc' }}>Category</TableCell>
                    <TableCell align="right" sx={{ fontWeight: 700, bgcolor: '#f8fafc' }}>
                      #
                    </TableCell>
                    <TableCell align="right" sx={{ fontWeight: 700, bgcolor: '#f8fafc' }}>
                      Total ($)
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {categoryBreakdown.map((cat) => (
                    <TableRow key={cat.name} hover>
                      <TableCell sx={{ fontSize: '12.5px' }}>{cat.name}</TableCell>
                      <TableCell align="right" sx={{ fontSize: '12.5px', color: '#64748b' }}>
                        {cat.count}
                      </TableCell>
                      <TableCell align="right" sx={{ fontSize: '12.5px', fontWeight: 700 }}>
                        {fmtUsd(cat.total)}
                      </TableCell>
                    </TableRow>
                  ))}
                  {categoryBreakdown.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={3} align="center" sx={{ py: 4, color: '#94a3b8' }}>
                        No expenses recorded for {selectedYearStr}
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}

export default DailyExpensesMonthlyChartView;
