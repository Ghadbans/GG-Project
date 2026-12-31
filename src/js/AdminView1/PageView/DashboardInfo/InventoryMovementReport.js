import React, { useMemo, useState, useEffect } from 'react';
import {
    Box, Table, TableBody, TableCell, TableContainer, TableHead,
    TableRow, Paper, Typography, FormControl, InputLabel, Select,
    MenuItem, Grid, Card, CardContent, Divider, TextField
} from '@mui/material';
import dayjs from 'dayjs';
import isBetween from 'dayjs/plugin/isBetween';
import ExcelJS from 'exceljs';
import { saveAs } from 'file-saver';
import { FileDownload } from '@mui/icons-material';
import Button from '@mui/material/Button';

import customParseFormat from 'dayjs/plugin/customParseFormat';
import { ACTIVE_POS_STATUSES, EXCLUDED_PURCHASE_STATUSES } from '../../../utils/canonicalFinanceUtils';

dayjs.extend(isBetween);
dayjs.extend(customParseFormat);

function InventoryMovementReport({ onInventoryIn, onInventoryOut, onInventoryReturn = [], onPos = [], selectedYear, onPeriodModeChange }) {
    const [dateRange, setDateRange] = useState(() => (selectedYear && selectedYear !== 'All' ? 'Year' : 'All'));
    const [customStart, setCustomStart] = useState(dayjs().startOf('month').format('YYYY-MM-DD'));
    const [customEnd, setCustomEnd] = useState(dayjs().endOf('month').format('YYYY-MM-DD'));
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        if (selectedYear && selectedYear !== 'All') {
            setDateRange('Year');
        } else if (selectedYear === 'All') {
            setDateRange('All');
        }
    }, [selectedYear]);

    useEffect(() => {
        if (typeof onPeriodModeChange === 'function') {
            onPeriodModeChange(dateRange);
        }
    }, [dateRange, onPeriodModeChange]);

    const processedData = useMemo(() => {
        const movement = {};

        const now = dayjs();
        let start, end;
        if (dateRange === 'Month') {
            start = now.startOf('month');
            end = now.endOf('month');
        } else if (dateRange === 'Year') {
            const targetYear = (selectedYear && selectedYear !== 'All' && !isNaN(Number(selectedYear)))
                ? Number(selectedYear)
                : now.year();
            start = dayjs().year(targetYear).startOf('year');
            end = dayjs().year(targetYear).endOf('year');
        } else if (dateRange === 'Custom') {
            start = dayjs(customStart).startOf('day');
            end = dayjs(customEnd).endOf('day');
        }

        const inRangeDate = (raw) => {
            if (dateRange === 'All') return true;
            let d = dayjs(raw, ['YYYY-MM-DD', 'DD/MM/YYYY', 'MM/DD/YYYY', 'YYYY/MM/DD'], true);
            if (!d.isValid()) d = dayjs(raw);
            return d.isValid() && d.isBetween(start, end, 'day', '[]');
        };

        const ensureSku = (sku) => {
            const key = String(sku || 'Unknown').trim() || 'Unknown';
            if (!movement[key]) movement[key] = { name: key, in: 0, returned: 0, out: 0, balance: 0 };
            return movement[key];
        };

        // 1. Process Purchases (Stock In — excluding void/draft)
        if (Array.isArray(onInventoryIn)) {
            onInventoryIn.forEach(proc => {
                if (EXCLUDED_PURCHASE_STATUSES.has(String(proc.status || '').trim().toLowerCase())) return;
                if (!inRangeDate(proc.itemPurchaseDate)) return;

                (proc.items || []).forEach(it => {
                    const sku = it.itemName?.itemName || (typeof it.itemName === 'string' ? it.itemName : 'Unknown');
                    ensureSku(sku).in += Number(it.itemQty || 0);
                });
            });
        }

        // 2. Process Item Returns (Returned back into Stock)
        if (Array.isArray(onInventoryReturn)) {
            onInventoryReturn.forEach(ret => {
                if (!inRangeDate(ret.itemReturnDate || ret.returnDate || ret.createdAt)) return;
                (ret.itemsQtyArray || ret.items || []).forEach(it => {
                    const sku = it.itemName?.itemName || (typeof it.itemName === 'string' ? it.itemName : 'Unknown');
                    const qty = Number(it.newItemReturn || it.itemReturn || it.itemQty || 0);
                    if (qty > 0) ensureSku(sku).returned += qty;
                });
            });
        }

        // 3. Process Item Outs (Projects / Maintenance Stock Out)
        if (Array.isArray(onInventoryOut)) {
            onInventoryOut.forEach(out => {
                if (!inRangeDate(out.itemOutDate)) return;

                (out.itemsQtyArray || []).forEach(it => {
                    const sku = it.itemName?.itemName || (typeof it.itemName === 'string' ? it.itemName : 'Unknown');
                    ensureSku(sku).out += Number(it.newItemOut || it.itemOut || 0);
                });
            });
        }

        // 4. Process Active POS Sales (Net POS Stock Out = itemQty - refundedQty)
        if (Array.isArray(onPos)) {
            onPos.forEach(pos => {
                if (!ACTIVE_POS_STATUSES.has(String(pos.status || '').trim().toLowerCase())) return;
                if (!inRangeDate(pos.invoiceDate)) return;
                (pos.items || []).forEach(it => {
                    const sku = it.itemName?.itemName || (typeof it.itemName === 'string' ? it.itemName : 'Unknown');
                    const netQty = Math.max(0, Number(it.itemQty || 0) - Number(it.refundedQty || 0));
                    if (netQty > 0) ensureSku(sku).out += netQty;
                });
            });
        }

        return Object.values(movement)
            .filter(item => (item.name ? String(item.name).toLowerCase().includes(searchTerm.toLowerCase()) : false))
            .map(item => ({ ...item, balance: item.in + item.returned - item.out }))
            .sort((a, b) => (b.in + b.returned + b.out) - (a.in + a.returned + a.out));
    }, [onInventoryIn, onInventoryOut, onInventoryReturn, onPos, dateRange, customStart, customEnd, selectedYear, searchTerm]);

    const exportToExcel = async () => {
        const workbook = new ExcelJS.Workbook();
        const worksheet = workbook.addWorksheet('Inventory Movement');
        worksheet.columns = [
            { header: 'Item Name', key: 'name', width: 30 },
            { header: 'Stock In (Purchased)', key: 'in', width: 18 },
            { header: 'Returned (+)', key: 'returned', width: 15 },
            { header: 'Stock Out (Proj/POS)', key: 'out', width: 18 },
            { header: 'Net Movement', key: 'balance', width: 15 },
        ];
        processedData.forEach(row => worksheet.addRow(row));
        const buffer = await workbook.xlsx.writeBuffer();
        saveAs(new Blob([buffer]), `Inventory_Movement_${dayjs().format('YYYY-MM-DD')}.xlsx`);
    };

    return (
        <Box>
            <Box sx={{ mb: 3, display: 'flex', gap: 2, flexWrap: 'wrap', alignItems: 'center' }}>
                <TextField
                    label="Search Item"
                    size="small"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
                <FormControl size="small" sx={{ width: 150 }}>
                    <InputLabel>Period</InputLabel>
                    <Select value={dateRange} label="Period" onChange={(e) => setDateRange(e.target.value)}>
                        <MenuItem value="All">All Time</MenuItem>
                        <MenuItem value="Month">This Month</MenuItem>
                        <MenuItem value="Year">This Year</MenuItem>
                        <MenuItem value="Custom">Custom Range</MenuItem>
                    </Select>
                </FormControl>
                {dateRange === 'Custom' && (
                    <>
                        <TextField
                            type="date"
                            label="From"
                            size="small"
                            value={customStart}
                            onChange={(e) => setCustomStart(e.target.value)}
                            InputLabelProps={{ shrink: true }}
                        />
                        <TextField
                            type="date"
                            label="To"
                            size="small"
                            value={customEnd}
                            onChange={(e) => setCustomEnd(e.target.value)}
                            InputLabelProps={{ shrink: true }}
                        />
                    </>
                )}
                <Button variant="contained" startIcon={<FileDownload />} onClick={exportToExcel} sx={{ ml: 'auto', backgroundColor: '#30368a' }}>
                    Export Excel
                </Button>
            </Box>

            <TableContainer component={Paper} elevation={0} sx={{ border: '1px solid #eee' }}>
                <Table stickyHeader>
                    <TableHead>
                        <TableRow>
                            <TableCell sx={{ fontWeight: 'bold' }}>Item Name</TableCell>
                            <TableCell align="right" sx={{ fontWeight: 'bold', color: 'success.main' }}>Stock In</TableCell>
                            <TableCell align="right" sx={{ fontWeight: 'bold', color: '#0284c7' }}>Returned (+)</TableCell>
                            <TableCell align="right" sx={{ fontWeight: 'bold', color: 'error.main' }}>Stock Out</TableCell>
                            <TableCell align="right" sx={{ fontWeight: 'bold' }}>Net Movement</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {processedData.map((row) => (
                            <TableRow key={row.name} hover>
                                <TableCell>{row.name}</TableCell>
                                <TableCell align="right">{row.in.toLocaleString()}</TableCell>
                                <TableCell align="right">{(row.returned || 0).toLocaleString()}</TableCell>
                                <TableCell align="right">{row.out.toLocaleString()}</TableCell>
                                <TableCell align="right" sx={{ fontWeight: 'bold' }}>
                                    {row.balance > 0 ? `+${row.balance}` : row.balance}
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </TableContainer>
        </Box>
    );
}

export default InventoryMovementReport;
