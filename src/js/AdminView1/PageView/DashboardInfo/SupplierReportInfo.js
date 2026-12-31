import React, { useState, useMemo } from 'react';
import {
    Box, Table, TableBody, TableCell, TableContainer, TableHead,
    TableRow, Paper, Typography, TextField, FormControl, InputLabel,
    Select, MenuItem, Grid, Card, CardContent, Dialog,
    DialogTitle, DialogContent, AppBar, Toolbar, Slide, IconButton, Button
} from '@mui/material';
import { Close, FileDownload } from '@mui/icons-material';
import dayjs from 'dayjs';
import isBetween from 'dayjs/plugin/isBetween';
import ExcelJS from 'exceljs';
import { saveAs } from 'file-saver';
import customParseFormat from 'dayjs/plugin/customParseFormat';
import {
    EXCLUDED_PURCHASE_STATUSES,
    resolveItemPurchaseTotalUSD,
    resolveItemPurchasePaymentUSD,
} from '../../../utils/canonicalFinanceUtils';

dayjs.extend(isBetween);
dayjs.extend(customParseFormat);

const Transition = React.forwardRef(function Transition(props, ref) {
    return <Slide direction="up" ref={ref} {...props} />;
});

function SupplierReportInfo({ onSuppliers, onItemPurchase }) {
    const [searchTerm, setSearchTerm] = useState('');
    const [filterPaid, setFilterPaid] = useState('All');
    const [selectedSupplier, setSelectedSupplier] = useState(null);
    const [openDetails, setOpenDetails] = useState(false);

    const processedData = useMemo(() => {
        let suppliersList = onSuppliers || [];
        let purchasesList = onItemPurchase || [];

        const supplierMap = {};

        // Initialize map with all suppliers
        suppliersList.forEach(supplier => {
            supplierMap[supplier._id] = {
                id: supplier._id,
                name: supplier.supplierName,
                storeName: supplier.storeName,
                totalBilled: 0,
                totalPaid: 0,
                balance: 0,
                status: 'Paid',
                purchases: []
            };
        });

        // Map purchases to suppliers and calculate (Rule 253: never drop bills with missing/unmatched manufacturerID; match Dashboard AP 1-to-1)
        purchasesList.forEach(purchase => {
            const stLower = String(purchase.status || 'Unpaid').trim().toLowerCase();
            if (EXCLUDED_PURCHASE_STATUSES.has(stLower)) return;

            let matchedSupplierId = purchase.manufacturerID;
            const rawMfg = String(purchase.manufacturer || '').trim();
            const rawMfgLower = rawMfg.toLowerCase();

            if (!matchedSupplierId || !supplierMap[matchedSupplierId]) {
                const found = suppliersList.find(s =>
                    (s.storeName && String(s.storeName).trim().toLowerCase() === rawMfgLower) ||
                    (s.supplierName && String(s.supplierName).trim().toLowerCase() === rawMfgLower)
                );
                if (found) {
                    matchedSupplierId = found._id;
                } else {
                    const fallbackKey = `unmatched:${rawMfgLower || 'unknown'}`;
                    if (!supplierMap[fallbackKey]) {
                        supplierMap[fallbackKey] = {
                            id: fallbackKey,
                            name: rawMfg || 'Unknown Supplier',
                            storeName: rawMfg || '-',
                            totalBilled: 0,
                            totalPaid: 0,
                            balance: 0,
                            unpaidCount: 0,
                            status: 'Paid',
                            purchases: []
                        };
                    }
                    matchedSupplierId = fallbackKey;
                }
            }

            if (matchedSupplierId && supplierMap[matchedSupplierId]) {
                const totalVal = resolveItemPurchaseTotalUSD(purchase, 2800);

                let purchaseStatus = purchase.status || 'Unpaid';
                if (stLower === 'partially-paid' || stLower === 'partially_paid') {
                    purchaseStatus = 'Partially-Paid';
                }

                let paidVal = 0;
                if (Array.isArray(purchase.payments) && purchase.payments.length > 0) {
                    paidVal = purchase.payments.reduce((sum, p) => sum + resolveItemPurchasePaymentUSD(p, 2800), 0);
                } else if (stLower === 'paid') {
                    paidVal = totalVal;
                }

                // Exact mirror of dashboardRoutes.js: Paid bills have $0 AP; only unpaid/partial bills > $0.005 count in AP
                const rawUnpaid = Math.max(0, totalVal - paidVal);
                const unpaidVal = (stLower !== 'paid' && rawUnpaid > 0.005) ? rawUnpaid : 0;

                supplierMap[matchedSupplierId].purchases.push({
                    ...purchase,
                    calculatedTotal: totalVal,
                    calculatedPaid: stLower === 'paid' ? totalVal : paidVal,
                    calculatedBalance: unpaidVal,
                    displayStatus: purchaseStatus
                });

                supplierMap[matchedSupplierId].totalBilled += totalVal;
                supplierMap[matchedSupplierId].totalPaid += (stLower === 'paid' ? totalVal : Math.min(totalVal, paidVal));
                supplierMap[matchedSupplierId].balance += unpaidVal;
                if (unpaidVal > 0.005) {
                    supplierMap[matchedSupplierId].unpaidCount = (supplierMap[matchedSupplierId].unpaidCount || 0) + 1;
                }
            }
        });

        // Finalize overall status
        Object.values(supplierMap).forEach(s => {
            if (s.totalBilled === 0) {
                s.status = '-';
            } else if (s.balance <= 0.005) {
                s.balance = 0;
                s.status = 'Paid';
            } else if (s.totalPaid > 0 && s.balance > 0.005) {
                s.status = 'Partially-Paid';
            } else {
                s.status = 'Unpaid';
            }
        });

        const searchTokens = searchTerm.trim().toLowerCase().split(/\s+/).filter(Boolean);
        return Object.values(supplierMap).filter(s => {
            const normName = (s.name || '').replace(/\s+/g, ' ').toLowerCase();
            const normStore = (s.storeName || '').replace(/\s+/g, ' ').toLowerCase();
            const matchesSearch = !searchTokens.length || searchTokens.every(token => normName.includes(token) || normStore.includes(token));
            
            const matchesStatus = filterPaid === 'All' || s.status === filterPaid;

            return matchesSearch && matchesStatus && s.purchases.length > 0; // only show suppliers with activity
        }).sort((a, b) => b.totalBilled - a.totalBilled);

    }, [onSuppliers, onItemPurchase, searchTerm, filterPaid]);

    const totals = useMemo(() => {
        return processedData.reduce((acc, curr) => ({
            billed: acc.billed + curr.totalBilled,
            paid: acc.paid + curr.totalPaid,
            balance: acc.balance + curr.balance
        }), { billed: 0, paid: 0, balance: 0 });
    }, [processedData]);

    const handleOpenDetails = (supplier) => {
        setSelectedSupplier(supplier);
        setOpenDetails(true);
    };

    const handleCloseDetails = () => {
        setOpenDetails(false);
        setSelectedSupplier(null);
    };

    const exportToExcel = async () => {
        const workbook = new ExcelJS.Workbook();
        const worksheet = workbook.addWorksheet('Supplier Payables');

        worksheet.columns = [
            { header: 'Supplier Name', key: 'name', width: 25 },
            { header: 'Store Name', key: 'store', width: 25 },
            { header: 'Total Billed', key: 'billed', width: 15 },
            { header: 'Total Paid', key: 'paid', width: 15 },
            { header: 'Balance Due', key: 'balance', width: 15 },
            { header: 'Status', key: 'status', width: 15 },
        ];

        processedData.forEach(row => {
            worksheet.addRow({
                name: row.name,
                store: row.storeName,
                billed: row.totalBilled,
                paid: row.totalPaid,
                balance: row.balance,
                status: row.status
            });
        });

        worksheet.getRow(1).font = { bold: true };
        worksheet.addRow([]);
        worksheet.addRow({
            name: 'TOTALS',
            billed: totals.billed,
            paid: totals.paid,
            balance: totals.balance
        }).font = { bold: true };

        const buffer = await workbook.xlsx.writeBuffer();
        saveAs(new Blob([buffer]), `Supplier_Payables_${dayjs().format('YYYY-MM-DD')}.xlsx`);
    };

    return (
        <Box>
            <Box sx={{ mb: 3, display: 'flex', gap: 2, flexWrap: 'wrap', alignItems: 'center' }}>
                <TextField
                    label="Search Supplier / Store"
                    size="small"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    sx={{ width: 250 }}
                />
                <FormControl size="small" sx={{ width: 180 }}>
                    <InputLabel>Status</InputLabel>
                    <Select
                        value={filterPaid}
                        label="Status"
                        onChange={(e) => setFilterPaid(e.target.value)}
                    >
                        <MenuItem value="All">All Statuses</MenuItem>
                        <MenuItem value="Paid">Fully Paid</MenuItem>
                        <MenuItem value="Partially-Paid">Partially Paid</MenuItem>
                        <MenuItem value="Unpaid">Unpaid</MenuItem>
                    </Select>
                </FormControl>

                <Button
                    variant="contained"
                    startIcon={<FileDownload />}
                    onClick={exportToExcel}
                    sx={{ ml: 'auto', backgroundColor: '#30368a' }}
                >
                    Export Excel
                </Button>
            </Box>

            <Grid container spacing={2} sx={{ mb: 3 }}>
                <Grid item xs={12} md={4}>
                    <Card sx={{ backgroundColor: '#e8f5e9' }}>
                        <CardContent>
                            <Typography color="textSecondary" variant="subtitle2">Total Billed</Typography>
                            <Typography variant="h5" sx={{ fontWeight: 'bold' }}>${totals.billed.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</Typography>
                        </CardContent>
                    </Card>
                </Grid>
                <Grid item xs={12} md={4}>
                    <Card sx={{ backgroundColor: '#e3f2fd' }}>
                        <CardContent>
                            <Typography color="textSecondary" variant="subtitle2">Total Paid to Suppliers</Typography>
                            <Typography variant="h5" sx={{ fontWeight: 'bold' }}>${totals.paid.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</Typography>
                        </CardContent>
                    </Card>
                </Grid>
                <Grid item xs={12} md={4}>
                    <Card sx={{ backgroundColor: '#fff3e0' }}>
                        <CardContent>
                            <Typography color="textSecondary" variant="subtitle2">Total Balance Due</Typography>
                            <Typography variant="h5" sx={{ fontWeight: 'bold', color: '#e65100' }}>${totals.balance.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</Typography>
                        </CardContent>
                    </Card>
                </Grid>
            </Grid>

            <TableContainer component={Paper} sx={{ boxShadow: 'none', border: '1px solid #eee' }}>
                <Table stickyHeader>
                    <TableHead>
                        <TableRow>
                            <TableCell sx={{ fontWeight: 'bold', backgroundColor: '#f8f9fa' }}>Supplier Name</TableCell>
                            <TableCell sx={{ fontWeight: 'bold', backgroundColor: '#f8f9fa' }}>Store Name</TableCell>
                            <TableCell align="right" sx={{ fontWeight: 'bold', backgroundColor: '#f8f9fa' }}>Total Billed</TableCell>
                            <TableCell align="right" sx={{ fontWeight: 'bold', backgroundColor: '#f8f9fa' }}>Total Paid</TableCell>
                            <TableCell align="right" sx={{ fontWeight: 'bold', backgroundColor: '#f8f9fa' }}>Balance Due</TableCell>
                            <TableCell align="center" sx={{ fontWeight: 'bold', backgroundColor: '#f8f9fa' }}>Status</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {processedData.map((row) => (
                            <TableRow key={row.id} hover>
                                <TableCell
                                    sx={{
                                        fontWeight: 'medium',
                                        cursor: 'pointer',
                                        color: '#30368a',
                                        '&:hover': { textDecoration: 'underline' }
                                    }}
                                    onClick={() => handleOpenDetails(row)}
                                >
                                    {row.name}
                                </TableCell>
                                <TableCell>{row.storeName}</TableCell>
                                <TableCell align="right">${row.totalBilled.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</TableCell>
                                <TableCell align="right" sx={{ color: 'success.main' }}>${row.totalPaid.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</TableCell>
                                <TableCell align="right" sx={{ color: row.balance > 0 ? 'error.main' : 'inherit' }}>
                                    ${row.balance.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}
                                </TableCell>
                                <TableCell align="center">
                                    <span style={{
                                        padding: '4px 8px',
                                        borderRadius: '4px',
                                        fontSize: '0.75rem',
                                        backgroundColor: row.status === 'Paid' ? '#e8f5e9' : row.status === 'Partially-Paid' ? '#fff3e0' : '#ffebee',
                                        color: row.status === 'Paid' ? '#2e7d32' : row.status === 'Partially-Paid' ? '#e65100' : '#c62828'
                                    }}>
                                        {row.status}
                                    </span>
                                </TableCell>
                            </TableRow>
                        ))}
                        {processedData.length === 0 && (
                            <TableRow>
                                <TableCell colSpan={6} align="center" sx={{ py: 3 }}>
                                    No data found for the selected criteria
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                    <TableHead>
                        <TableRow>
                            <TableCell colSpan={2} sx={{ fontWeight: 'bold', backgroundColor: '#f8f9fa' }}>TOTALS</TableCell>
                            <TableCell align="right" sx={{ fontWeight: 'bold', backgroundColor: '#f8f9fa' }}>${totals.billed.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</TableCell>
                            <TableCell align="right" sx={{ fontWeight: 'bold', backgroundColor: '#f8f9fa' }}>${totals.paid.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</TableCell>
                            <TableCell align="right" sx={{ fontWeight: 'bold', backgroundColor: '#f8f9fa' }}>${totals.balance.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</TableCell>
                            <TableCell sx={{ backgroundColor: '#f8f9fa' }}></TableCell>
                        </TableRow>
                    </TableHead>
                </Table>
            </TableContainer>

            <Dialog disableEnforceFocus disableRestoreFocus
                fullScreen
                open={openDetails}
                onClose={handleCloseDetails}
                TransitionComponent={Transition}
            >
                <AppBar sx={{ position: 'relative', backgroundColor: '#30368a' }}>
                    <Toolbar>
                        <IconButton
                            edge="start"
                            color="inherit"
                            onClick={handleCloseDetails}
                            aria-label="close"
                        >
                            <Close />
                        </IconButton>
                        <Typography sx={{ ml: 2, flex: 1 }} variant="h6" component="div">
                            Supplier Breakdown: {selectedSupplier?.name} ({selectedSupplier?.storeName})
                        </Typography>
                        <Button autoFocus color="inherit" onClick={handleCloseDetails}>
                            Close
                        </Button>
                    </Toolbar>
                </AppBar>
                <DialogContent sx={{ p: 4, backgroundColor: '#f5f5f5' }}>
                    <Card sx={{ mb: 3 }}>
                        <CardContent>
                            <Grid container spacing={4}>
                                <Grid item xs={12} md={4}>
                                    <Typography variant="overline" color="textSecondary">Total Billed</Typography>
                                    <Typography variant="h5" sx={{ color: '#2e7d32', fontWeight: 'bold' }}>
                                        ${(selectedSupplier?.totalBilled || 0).toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}
                                    </Typography>
                                </Grid>
                                <Grid item xs={12} md={4}>
                                    <Typography variant="overline" color="textSecondary">Total Paid</Typography>
                                    <Typography variant="h5" sx={{ color: '#0288d1', fontWeight: 'bold' }}>
                                        ${(selectedSupplier?.totalPaid || 0).toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}
                                    </Typography>
                                </Grid>
                                <Grid item xs={12} md={4}>
                                    <Typography variant="overline" color="textSecondary">Balance Due</Typography>
                                    <Typography variant="h5" sx={{ color: '#d32f2f', fontWeight: 'bold' }}>
                                        ${(selectedSupplier?.balance || 0).toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}
                                    </Typography>
                                </Grid>
                            </Grid>
                        </CardContent>
                    </Card>

                    <TableContainer component={Paper} sx={{ boxShadow: 'none', border: '1px solid #eee' }}>
                        <Table stickyHeader>
                            <TableHead>
                                <TableRow>
                                    <TableCell sx={{ fontWeight: 'bold', backgroundColor: '#f8f9fa' }}>Date</TableCell>
                                    <TableCell sx={{ fontWeight: 'bold', backgroundColor: '#f8f9fa' }}>Purchase Ref</TableCell>
                                    <TableCell sx={{ fontWeight: 'bold', backgroundColor: '#f8f9fa' }}>Description / Project</TableCell>
                                    <TableCell align="right" sx={{ fontWeight: 'bold', backgroundColor: '#f8f9fa' }}>Billed Amount</TableCell>
                                    <TableCell align="right" sx={{ fontWeight: 'bold', backgroundColor: '#f8f9fa' }}>Paid Amount</TableCell>
                                    <TableCell align="right" sx={{ fontWeight: 'bold', backgroundColor: '#f8f9fa' }}>Balance</TableCell>
                                    <TableCell align="center" sx={{ fontWeight: 'bold', backgroundColor: '#f8f9fa' }}>Status</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {selectedSupplier?.purchases
                                    ?.sort((a, b) => new Date(a.itemPurchaseDate) - new Date(b.itemPurchaseDate))
                                    .map((item, idx) => {
                                        return (
                                            <TableRow key={idx} hover>
                                                <TableCell>{dayjs(item.itemPurchaseDate).format('DD/MM/YYYY')}</TableCell>
                                                <TableCell>{item.itemPurchaseNumber}</TableCell>
                                                <TableCell>{(item.projectName && typeof item.projectName === 'object') ? (item.projectName.name || item.projectName.projectName || '') : (typeof item.projectName === 'string' ? item.projectName : (item.description || ''))}</TableCell>
                                                <TableCell align="right">${(item.calculatedTotal || 0).toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</TableCell>
                                                <TableCell align="right">${(item.calculatedPaid || 0).toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</TableCell>
                                                <TableCell align="right" sx={{ fontWeight: 'bold', color: item.calculatedBalance > 0 ? '#d32f2f' : 'inherit' }}>
                                                    ${(item.calculatedBalance || 0).toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}
                                                </TableCell>
                                                <TableCell align="center">
                                                    <span style={{
                                                        padding: '4px 8px',
                                                        borderRadius: '4px',
                                                        fontSize: '0.75rem',
                                                        backgroundColor: item.displayStatus === 'Paid' ? '#e8f5e9' : item.displayStatus === 'Partially-Paid' ? '#fff3e0' : '#ffebee',
                                                        color: item.displayStatus === 'Paid' ? '#2e7d32' : item.displayStatus === 'Partially-Paid' ? '#e65100' : '#c62828'
                                                    }}>
                                                        {item.displayStatus}
                                                    </span>
                                                </TableCell>
                                            </TableRow>
                                        );
                                    })}
                                {(!selectedSupplier?.purchases || selectedSupplier.purchases.length === 0) && (
                                    <TableRow>
                                        <TableCell colSpan={7} align="center" sx={{ py: 3 }}>
                                            No purchases found for this supplier.
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </TableContainer>
                </DialogContent>
            </Dialog>
        </Box>
    );
}

export default SupplierReportInfo;
