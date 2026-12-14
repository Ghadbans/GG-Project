import React, { useEffect, useState } from 'react';
import SidebarDash from '../../../component/SidebarDash';
import { useSelector, useDispatch } from 'react-redux';
import { selectCurrentUser, logOut } from '../../../features/auth/authSlice';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import {
  Container, Typography, Paper, Grid, TextField, Button, Box, IconButton,
  CssBaseline, AppBar, Toolbar, Drawer, Divider, List, Table, TableBody,
  TableCell, TableHead, TableRow, TableContainer, Dialog, DialogTitle,
  DialogContent, DialogActions, Chip, Switch, FormControlLabel, MenuItem,
  CircularProgress, Alert, Tooltip, InputAdornment
} from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import AutoFixHighIcon from '@mui/icons-material/AutoFixHigh';
import SearchIcon from '@mui/icons-material/Search';
import NotificationVIewInfo from '../../NotificationVIewInfo';
import MessageAdminView from '../../MessageAdminView';
import Logout from '../../../component/NetworkLogoutIcon';
import { styled } from '@mui/material/styles';
import { ENDPOINT_URL } from '../../../apiConfig';
import { toast } from 'react-toastify';
import { confirmAction } from '../../../utils/nonBlockingDialog';

const drawerWidth = 240;

const MainContent = styled('main', { shouldForwardProp: (prop) => prop !== 'open' })(
  ({ theme, open }) => ({
    flexGrow: 1,
    padding: 0,
    transition: theme.transitions.create('margin', {
      easing: theme.transitions.easing.sharp,
      duration: theme.transitions.duration.leavingScreen,
    }),
    marginLeft: `-${drawerWidth}px`,
    ...(open && {
      transition: theme.transitions.create('margin', {
        easing: theme.transitions.easing.easeOut,
        duration: theme.transitions.duration.enteringScreen,
      }),
      marginLeft: 0,
    }),
  })
);

const EMPTY_PRODUCT = {
  name: '',
  code: '',
  category: 'Blocks',
  unit: 'pcs',
  sellingPriceUSD: 0,
  sellingPriceFC: 0,
  batchUnit: 'Sack (50kg)',
  expectedYieldMin: 30,
  expectedYieldMax: 35,
  recipe: [
    { materialName: 'Cement (50kg)', qtyPerBatch: 1, unit: 'sack', unitCostUSD: 0 },
    { materialName: '0-5mm Crushed Aggregate (Concasse)', qtyPerBatch: 6, unit: 'wheelbarrow', unitCostUSD: 0 },
  ],
  laborPricingMode: 'tiered',
  standardSpots: 3,
  perSackRateFC: 0,
  perUnitRateFC: 0,
  laborTiers: {
    t1_sacks: 6, t1_rate: 9000,
    t2_sacks: 7, t2_rate: 16500,
    t3_sacks: 8, t3_rate: 19000,
    t4_sacks: 12, t4_rate: 21500,
  },
  damagePenaltyFC: 3000,
  isActive: true,
  notes: '',
};

function FactoryProductsView() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const user = useSelector(selectCurrentUser);
  const [sideBar, setSideBar] = useState(true);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [showInactive, setShowInactive] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_PRODUCT);

  const handleLogout = () => {
    localStorage.removeItem('user');
    dispatch(logOut());
    navigate('/');
  };

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${ENDPOINT_URL}/factory-products`);
      setProducts(Array.isArray(res.data?.data) ? res.data.data : []);
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to load factory products');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleOpenCreate = () => {
    setEditingId(null);
    setForm(JSON.parse(JSON.stringify(EMPTY_PRODUCT)));
    setDialogOpen(true);
  };

  const handleOpenEdit = (prod) => {
    setEditingId(prod._id);
    setForm({
      ...EMPTY_PRODUCT,
      ...prod,
      recipe: Array.isArray(prod.recipe) && prod.recipe.length > 0
        ? prod.recipe.map((r) => ({ ...r }))
        : [{ materialName: 'Cement (50kg)', qtyPerBatch: 1, unit: 'sack', unitCostUSD: 0 }],
      laborTiers: { ...EMPTY_PRODUCT.laborTiers, ...(prod.laborTiers || {}) },
    });
    setDialogOpen(true);
  };

  const handleRecipeChange = (idx, field, val) => {
    setForm((prev) => {
      const next = [...prev.recipe];
      next[idx] = { ...next[idx], [field]: field === 'qtyPerBatch' || field === 'unitCostUSD' ? Number(val) : val };
      return { ...prev, recipe: next };
    });
  };

  const handleAddRecipeRow = () => {
    setForm((prev) => ({
      ...prev,
      recipe: [...prev.recipe, { materialName: '', qtyPerBatch: 1, unit: 'wheelbarrow', unitCostUSD: 0 }],
    }));
  };

  const handleRemoveRecipeRow = (idx) => {
    setForm((prev) => ({
      ...prev,
      recipe: prev.recipe.filter((_, i) => i !== idx),
    }));
  };

  const handleTierChange = (field, val) => {
    setForm((prev) => ({
      ...prev,
      laborTiers: { ...prev.laborTiers, [field]: Number(val) || 0 },
    }));
  };

  const handleSave = async () => {
    if (!String(form.name || '').trim()) {
      toast.error('Product name is required');
      return;
    }
    setSaving(true);
    try {
      const payload = {
        ...form,
        name: String(form.name).trim(),
        sellingPriceUSD: Math.max(0, Number(form.sellingPriceUSD) || 0),
        sellingPriceFC: Math.max(0, Number(form.sellingPriceFC) || 0),
        expectedYieldMin: Math.max(0, Number(form.expectedYieldMin) || 0),
        expectedYieldMax: Math.max(0, Number(form.expectedYieldMax) || 0),
        standardSpots: Math.max(1, Number(form.standardSpots) || 3),
        perSackRateFC: Math.max(0, Number(form.perSackRateFC) || 0),
        perUnitRateFC: Math.max(0, Number(form.perUnitRateFC) || 0),
        damagePenaltyFC: Math.max(0, Number(form.damagePenaltyFC) || 0),
        recipe: (form.recipe || []).filter((r) => String(r.materialName || '').trim()),
      };
      if (editingId) {
        await axios.put(`${ENDPOINT_URL}/update-factory-product/${editingId}`, payload);
        toast.success('Factory product updated!');
      } else {
        await axios.post(`${ENDPOINT_URL}/create-factory-product`, payload);
        toast.success('Factory product created!');
      }
      setDialogOpen(false);
      await fetchProducts();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to save product');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (prod) => {
    try {
      await axios.put(`${ENDPOINT_URL}/update-factory-product/${prod._id}`, { isActive: !prod.isActive });
      toast.success(`"${prod.name}" ${!prod.isActive ? 'activated' : 'deactivated'}`);
      await fetchProducts();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to update status');
    }
  };

  const handleDelete = async (prod) => {
    if (!await confirmAction(`Delete "${prod.name}"? (Products with existing production/sales history cannot be deleted and should be deactivated instead.)`)) {
      return;
    }
    try {
      await axios.delete(`${ENDPOINT_URL}/delete-factory-product/${prod._id}`);
      toast.success(`"${prod.name}" deleted`);
      await fetchProducts();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Cannot delete product');
    }
  };

  const handleSeedDefaults = async () => {
    try {
      const res = await axios.post(`${ENDPOINT_URL}/seed-default-factory-products`, {});
      toast.success(res.data?.message || 'Default products synced');
      await fetchProducts();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Seed failed');
    }
  };

  const filtered = products.filter((p) => {
    if (!showInactive && p.isActive === false) return false;
    if (!searchTerm.trim()) return true;
    const q = searchTerm.toLowerCase();
    return (
      String(p.name || '').toLowerCase().includes(q) ||
      String(p.code || '').toLowerCase().includes(q) ||
      String(p.category || '').toLowerCase().includes(q)
    );
  });

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', backgroundColor: '#f4f6f8' }}>
      <CssBaseline />
      <AppBar position="fixed" sx={{ zIndex: (theme) => theme.zIndex.drawer + 1, backgroundColor: '#30368a' }}>
        <Toolbar>
          <IconButton color="inherit" edge="start" onClick={() => setSideBar(!sideBar)} sx={{ mr: 2 }}>
            <MenuIcon />
          </IconButton>
          <Typography variant="h6" noWrap component="div" sx={{ flexGrow: 1, fontWeight: 700 }}>
            FACTORY — Products & Recipes Manager
          </Typography>
          <NotificationVIewInfo />
          <MessageAdminView name={user?.data?.userName} role={user?.data?.role} />
          <Logout onClick={handleLogout} />
        </Toolbar>
      </AppBar>

      <Drawer
        variant="persistent"
        open={sideBar}
        sx={{
          width: drawerWidth,
          flexShrink: 0,
          '& .MuiDrawer-paper': { width: drawerWidth, boxSizing: 'border-box', backgroundColor: '#fff' },
        }}
      >
        <Toolbar />
        <Divider />
        <List>
          <SidebarDash />
        </List>
      </Drawer>

      <MainContent open={sideBar}>
        <Toolbar />
        <Container maxWidth="xl" sx={{ py: 3 }}>
          <Paper sx={{ p: 3, mb: 3, borderRadius: 2 }}>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 2, mb: 2 }}>
              <Box>
                <Typography variant="h5" fontWeight={700} color="#30368a">
                  Factory Products & Production Recipes
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Configure manufactured items, unit selling prices, expected yields per batch/sack, raw material recipes, and labor rules.
                </Typography>
              </Box>
              <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap' }}>
                <Button variant="outlined" startIcon={<AutoFixHighIcon />} onClick={handleSeedDefaults}>
                  Sync Default Blocks
                </Button>
                <Button variant="contained" startIcon={<AddIcon />} onClick={handleOpenCreate} sx={{ backgroundColor: '#30368a' }}>
                  Add Product
                </Button>
              </Box>
            </Box>

            <Box sx={{ display: 'flex', gap: 2, alignItems: 'center', flexWrap: 'wrap', mb: 2 }}>
              <TextField
                size="small"
                placeholder="Search products, codes, categories..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                sx={{ minWidth: 280 }}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon fontSize="small" />
                    </InputAdornment>
                  ),
                }}
              />
              <FormControlLabel
                control={<Switch checked={showInactive} onChange={(e) => setShowInactive(e.target.checked)} />}
                label="Show Inactive"
              />
            </Box>

            {loading ? (
              <Box sx={{ display: 'flex', justifyContent: 'center', py: 5 }}>
                <CircularProgress />
              </Box>
            ) : filtered.length === 0 ? (
              <Alert severity="info">No factory products found. Click "Add Product" or "Sync Default Blocks".</Alert>
            ) : (
              <TableContainer>
                <Table size="small">
                  <TableHead sx={{ backgroundColor: '#eef2ff' }}>
                    <TableRow>
                      <TableCell><strong>Product</strong></TableCell>
                      <TableCell><strong>Category</strong></TableCell>
                      <TableCell align="right"><strong>Selling Price</strong></TableCell>
                      <TableCell align="center"><strong>Expected Yield / Batch</strong></TableCell>
                      <TableCell><strong>Raw Material Recipe</strong></TableCell>
                      <TableCell><strong>Labor Mode</strong></TableCell>
                      <TableCell align="right"><strong>Damage Penalty</strong></TableCell>
                      <TableCell align="center"><strong>Active</strong></TableCell>
                      <TableCell align="center"><strong>Actions</strong></TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {filtered.map((p) => (
                      <TableRow key={p._id} hover sx={{ opacity: p.isActive === false ? 0.55 : 1 }}>
                        <TableCell>
                          <Typography fontWeight={700} variant="body2">{p.name}</Typography>
                          {p.code && <Typography variant="caption" color="text.secondary">{p.code}</Typography>}
                        </TableCell>
                        <TableCell>
                          <Chip label={p.category || 'Blocks'} size="small" variant="outlined" />
                        </TableCell>
                        <TableCell align="right">
                          <Typography variant="body2" fontWeight={600}>
                            ${Number(p.sellingPriceUSD || 0).toFixed(2)}
                          </Typography>
                          {Number(p.sellingPriceFC || 0) > 0 && (
                            <Typography variant="caption" color="text.secondary">
                              {Number(p.sellingPriceFC).toLocaleString()} FC
                            </Typography>
                          )}
                        </TableCell>
                        <TableCell align="center">
                          <Chip
                            size="small"
                            color="primary"
                            variant="outlined"
                            label={`${p.expectedYieldMin || 0}–${p.expectedYieldMax || 0} ${p.unit || 'pcs'} / ${p.batchUnit || 'Sack'}`}
                          />
                        </TableCell>
                        <TableCell>
                          {(p.recipe || []).length === 0 ? (
                            <Typography variant="caption" color="text.secondary">—</Typography>
                          ) : (
                            (p.recipe || []).map((r, i) => (
                              <Typography key={i} variant="caption" display="block">
                                • {r.qtyPerBatch} {r.unit} {r.materialName}
                              </Typography>
                            ))
                          )}
                        </TableCell>
                        <TableCell>
                          <Chip
                            size="small"
                            label={
                              p.laborPricingMode === 'per_sack'
                                ? `Per Sack (${Number(p.perSackRateFC || 0).toLocaleString()} FC)`
                                : p.laborPricingMode === 'per_unit'
                                ? `Per Unit (${Number(p.perUnitRateFC || 0).toLocaleString()} FC)`
                                : 'Tiered (Sacks)'
                            }
                          />
                        </TableCell>
                        <TableCell align="right">
                          {Number(p.damagePenaltyFC || 0).toLocaleString()} FC
                        </TableCell>
                        <TableCell align="center">
                          <Switch
                            size="small"
                            checked={p.isActive !== false}
                            onChange={() => handleToggleActive(p)}
                          />
                        </TableCell>
                        <TableCell align="center">
                          <Tooltip title="Edit Product & Recipe">
                            <IconButton size="small" color="primary" onClick={() => handleOpenEdit(p)}>
                              <EditIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Delete (Blocked if historical records exist)">
                            <IconButton size="small" color="error" onClick={() => handleDelete(p)}>
                              <DeleteIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            )}
          </Paper>
        </Container>
      </MainContent>

      <Dialog disableEnforceFocus disableRestoreFocus open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle sx={{ fontWeight: 700, color: '#30368a' }}>
          {editingId ? `Edit Factory Product — ${form.name}` : 'Create New Factory Product'}
        </DialogTitle>
        <DialogContent dividers>
          <Grid container spacing={2} sx={{ mt: 0.5 }}>
            <Grid item xs={12} sm={5}>
              <TextField
                fullWidth size="small" label="Product Name *"
                placeholder="e.g. Block 20, Pavers 6cm, Curbstone"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </Grid>
            <Grid item xs={6} sm={3}>
              <TextField
                fullWidth size="small" label="Code" placeholder="e.g. BLK-20"
                value={form.code}
                onChange={(e) => setForm({ ...form, code: e.target.value })}
              />
            </Grid>
            <Grid item xs={6} sm={2}>
              <TextField
                fullWidth select size="small" label="Category"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
              >
                {['Blocks', 'Pavers', 'Curbstones', 'Precast', 'Custom'].map((c) => (
                  <MenuItem key={c} value={c}>{c}</MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid item xs={6} sm={2}>
              <TextField
                fullWidth size="small" label="Unit" value={form.unit}
                onChange={(e) => setForm({ ...form, unit: e.target.value })}
              />
            </Grid>

            <Grid item xs={6} sm={3}>
              <TextField
                fullWidth size="small" type="number" label="Selling Price (USD)"
                value={form.sellingPriceUSD}
                onChange={(e) => setForm({ ...form, sellingPriceUSD: e.target.value })}
              />
            </Grid>
            <Grid item xs={6} sm={3}>
              <TextField
                fullWidth size="small" type="number" label="Selling Price (FC)"
                value={form.sellingPriceFC}
                onChange={(e) => setForm({ ...form, sellingPriceFC: e.target.value })}
              />
            </Grid>
            <Grid item xs={6} sm={3}>
              <TextField
                fullWidth size="small" type="number" label="Expected Yield Min / Batch"
                value={form.expectedYieldMin}
                onChange={(e) => setForm({ ...form, expectedYieldMin: e.target.value })}
              />
            </Grid>
            <Grid item xs={6} sm={3}>
              <TextField
                fullWidth size="small" type="number" label="Expected Yield Max / Batch"
                value={form.expectedYieldMax}
                onChange={(e) => setForm({ ...form, expectedYieldMax: e.target.value })}
              />
            </Grid>

            <Grid item xs={12}>
              <Divider sx={{ my: 1 }}>
                <Chip label="Raw Material Consumption Recipe (per Batch / Sack)" size="small" />
              </Divider>
              {(form.recipe || []).map((row, idx) => (
                <Grid container spacing={1} key={idx} sx={{ mb: 1 }} alignItems="center">
                  <Grid item xs={12} sm={5}>
                    <TextField
                      fullWidth size="small" label="Material Name"
                      placeholder="e.g. Cement (50kg), 0-5mm Crushed Aggregate"
                      value={row.materialName}
                      onChange={(e) => handleRecipeChange(idx, 'materialName', e.target.value)}
                    />
                  </Grid>
                  <Grid item xs={4} sm={2}>
                    <TextField
                      fullWidth size="small" type="number" label="Qty / Batch"
                      value={row.qtyPerBatch}
                      onChange={(e) => handleRecipeChange(idx, 'qtyPerBatch', e.target.value)}
                    />
                  </Grid>
                  <Grid item xs={4} sm={2}>
                    <TextField
                      fullWidth size="small" label="Unit"
                      value={row.unit}
                      onChange={(e) => handleRecipeChange(idx, 'unit', e.target.value)}
                    />
                  </Grid>
                  <Grid item xs={3} sm={2}>
                    <TextField
                      fullWidth size="small" type="number" label="Cost USD"
                      value={row.unitCostUSD}
                      onChange={(e) => handleRecipeChange(idx, 'unitCostUSD', e.target.value)}
                    />
                  </Grid>
                  <Grid item xs={1} sm={1}>
                    <IconButton size="small" color="error" onClick={() => handleRemoveRecipeRow(idx)}>
                      <DeleteIcon fontSize="small" />
                    </IconButton>
                  </Grid>
                </Grid>
              ))}
              <Button size="small" startIcon={<AddIcon />} onClick={handleAddRecipeRow}>
                Add Material Ingredient
              </Button>
            </Grid>

            <Grid item xs={12}>
              <Divider sx={{ my: 1 }}>
                <Chip label="Labor & Damage Rules" size="small" />
              </Divider>
            </Grid>
            <Grid item xs={6} sm={4}>
              <TextField
                fullWidth select size="small" label="Labor Pricing Mode"
                value={form.laborPricingMode}
                onChange={(e) => setForm({ ...form, laborPricingMode: e.target.value })}
              >
                <MenuItem value="tiered">Tiered (by Sacks)</MenuItem>
                <MenuItem value="per_sack">Per Sack (FC)</MenuItem>
                <MenuItem value="per_unit">Per Unit Produced (FC)</MenuItem>
              </TextField>
            </Grid>
            <Grid item xs={6} sm={4}>
              <TextField
                fullWidth size="small" type="number" label="Standard Crew Spots"
                value={form.standardSpots}
                onChange={(e) => setForm({ ...form, standardSpots: e.target.value })}
              />
            </Grid>
            <Grid item xs={12} sm={4}>
              <TextField
                fullWidth size="small" type="number" label="Damage Penalty (FC / unit)"
                value={form.damagePenaltyFC}
                onChange={(e) => setForm({ ...form, damagePenaltyFC: e.target.value })}
              />
            </Grid>

            {form.laborPricingMode === 'per_sack' && (
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth size="small" type="number" label="Per-Sack Team Rate (FC)"
                  value={form.perSackRateFC}
                  onChange={(e) => setForm({ ...form, perSackRateFC: e.target.value })}
                />
              </Grid>
            )}
            {form.laborPricingMode === 'per_unit' && (
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth size="small" type="number" label="Per-Unit Team Rate (FC)"
                  value={form.perUnitRateFC}
                  onChange={(e) => setForm({ ...form, perUnitRateFC: e.target.value })}
                />
              </Grid>
            )}
            {form.laborPricingMode === 'tiered' && (
              <>
                <Grid item xs={6} sm={3}>
                  <TextField fullWidth size="small" type="number" label="T1 Max Sacks" value={form.laborTiers.t1_sacks} onChange={(e) => handleTierChange('t1_sacks', e.target.value)} />
                </Grid>
                <Grid item xs={6} sm={3}>
                  <TextField fullWidth size="small" type="number" label="T1 Rate / Sack (FC)" value={form.laborTiers.t1_rate} onChange={(e) => handleTierChange('t1_rate', e.target.value)} />
                </Grid>
                <Grid item xs={6} sm={3}>
                  <TextField fullWidth size="small" type="number" label="T2 Max Sacks" value={form.laborTiers.t2_sacks} onChange={(e) => handleTierChange('t2_sacks', e.target.value)} />
                </Grid>
                <Grid item xs={6} sm={3}>
                  <TextField fullWidth size="small" type="number" label="T2 Flat Rate (FC)" value={form.laborTiers.t2_rate} onChange={(e) => handleTierChange('t2_rate', e.target.value)} />
                </Grid>
                <Grid item xs={6} sm={3}>
                  <TextField fullWidth size="small" type="number" label="T3 Max Sacks" value={form.laborTiers.t3_sacks} onChange={(e) => handleTierChange('t3_sacks', e.target.value)} />
                </Grid>
                <Grid item xs={6} sm={3}>
                  <TextField fullWidth size="small" type="number" label="T3 Flat Rate (FC)" value={form.laborTiers.t3_rate} onChange={(e) => handleTierChange('t3_rate', e.target.value)} />
                </Grid>
                <Grid item xs={6} sm={3}>
                  <TextField fullWidth size="small" type="number" label="T4 Max Sacks" value={form.laborTiers.t4_sacks} onChange={(e) => handleTierChange('t4_sacks', e.target.value)} />
                </Grid>
                <Grid item xs={6} sm={3}>
                  <TextField fullWidth size="small" type="number" label="T4 Flat Rate (FC)" value={form.laborTiers.t4_rate} onChange={(e) => handleTierChange('t4_rate', e.target.value)} />
                </Grid>
              </>
            )}

            <Grid item xs={12}>
              <TextField
                fullWidth size="small" label="Notes"
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleSave} disabled={saving} sx={{ backgroundColor: '#30368a' }}>
            {saving ? 'Saving...' : editingId ? 'Save Changes' : 'Create Product'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

export default FactoryProductsView;
