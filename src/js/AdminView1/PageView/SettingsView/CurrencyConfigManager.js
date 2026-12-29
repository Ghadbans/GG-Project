import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import {
  Box,
  Grid,
  Paper,
  Typography,
  TextField,
  Button,
  Chip,
  Switch,
  FormControlLabel,
  MenuItem,
  CircularProgress,
  Divider,
} from '@mui/material';
import SaveIcon from '@mui/icons-material/Save';
import CurrencyExchangeIcon from '@mui/icons-material/CurrencyExchange';
import { ENDPOINT_URL } from '../../../apiConfig';
import useCurrencyConfig from '../../../hooks/useCurrencyConfig';
import { broadcastCompanyProfileUpdated } from '../../../hooks/useCompanyProfile';
import { CURRENCY_PRESETS, formatPrimaryAmount, formatSecondaryAmount } from '../../../utils/currencyUtils';

export default function CurrencyConfigManager() {
  const { currencyConfig, refetch } = useCurrencyConfig();
  const [form, setForm] = useState(currencyConfig);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setForm(currencyConfig);
  }, [currencyConfig]);

  const updatePrimary = (key, val) => {
    setForm((prev) => ({ ...prev, primary: { ...prev.primary, [key]: val } }));
  };

  const updateSecondary = (key, val) => {
    setForm((prev) => ({ ...prev, secondary: { ...prev.secondary, [key]: val } }));
  };

  const updateRateLabel = (key, val) => {
    setForm((prev) => ({ ...prev, rateLabels: { ...prev.rateLabels, [key]: val } }));
  };

  const applyPreset = (preset) => {
    setForm({
      ...preset.config,
      primary: { ...preset.config.primary },
      secondary: { ...preset.config.secondary },
      rateLabels: { ...preset.config.rateLabels },
    });
    toast.info(`Applied ${preset.label} preset. Click Save Currency Settings to apply.`);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await axios.put(`${ENDPOINT_URL}/companyProfile/currency-config`, {
        currencyConfig: form,
      });
      const savedDoc = res?.data?.data || null;
      toast.success('Currency configuration saved! Historical records remain unchanged.');
      broadcastCompanyProfileUpdated(savedDoc);
      if (typeof refetch === 'function') refetch(true);
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to save currency configuration.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Paper elevation={0} sx={{ p: 2.5, mb: 2.5, borderRadius: 2.5, border: '1px solid #e2e8f0', bgcolor: '#ffffff' }}>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 1, mb: 1.5 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <CurrencyExchangeIcon sx={{ color: '#30368a', fontSize: 22 }} />
          <Typography variant="subtitle1" fontWeight={700} color="#0f172a">
            Company Currency Configuration (Primary &amp; Secondary)
          </Typography>
        </Box>
        <FormControlLabel
          control={
            <Switch
              checked={Boolean(form.enableDualCurrency)}
              onChange={(e) => setForm((prev) => ({ ...prev, enableDualCurrency: e.target.checked }))}
              color="primary"
            />
          }
          label={<Typography variant="body2" fontWeight={600}>Enable Dual Currency</Typography>}
        />
      </Box>

      {/* Presets */}
      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75, mb: 2 }}>
        {CURRENCY_PRESETS.map((preset) => (
          <Chip
            key={preset.id}
            size="small"
            label={preset.label}
            variant="outlined"
            onClick={() => applyPreset(preset)}
            sx={{
              fontWeight: 600,
              borderColor: '#cbd5e1',
              '&:hover': { bgcolor: '#eef2ff', borderColor: '#30368a', color: '#30368a' },
            }}
          />
        ))}
      </Box>

      <Grid container spacing={2}>
        {/* Primary Currency */}
        <Grid item xs={12} md={6}>
          <Box sx={{ p: 1.75, borderRadius: 2, bgcolor: '#f8fafc', border: '1px solid #e2e8f0' }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.25 }}>
              <Typography variant="caption" fontWeight={800} color="#30368a" sx={{ textTransform: 'uppercase' }}>
                Primary Currency
              </Typography>
              <Chip size="small" label={`Preview: ${formatPrimaryAmount(1250.5, form)}`} sx={{ bgcolor: '#eef2ff', color: '#30368a', fontWeight: 700 }} />
            </Box>
            <Grid container spacing={1.25}>
              <Grid item xs={6} sm={3}>
                <TextField fullWidth size="small" label="Code" placeholder="USD" value={form.primary?.code || ''} onChange={(e) => updatePrimary('code', e.target.value.toUpperCase())} />
              </Grid>
              <Grid item xs={6} sm={3}>
                <TextField fullWidth size="small" label="Symbol" placeholder="$" value={form.primary?.symbol || ''} onChange={(e) => updatePrimary('symbol', e.target.value)} />
              </Grid>
              <Grid item xs={6} sm={3}>
                <TextField fullWidth select size="small" label="Position" value={form.primary?.position || 'before'} onChange={(e) => updatePrimary('position', e.target.value)}>
                  <MenuItem value="before">Before ($100)</MenuItem>
                  <MenuItem value="after">After (100 €)</MenuItem>
                </TextField>
              </Grid>
              <Grid item xs={6} sm={3}>
                <TextField fullWidth select size="small" label="Decimals" value={form.primary?.decimals ?? 2} onChange={(e) => updatePrimary('decimals', Number(e.target.value))}>
                  <MenuItem value={0}>0</MenuItem>
                  <MenuItem value={2}>2</MenuItem>
                  <MenuItem value={3}>3</MenuItem>
                </TextField>
              </Grid>
            </Grid>
          </Box>
        </Grid>

        {/* Secondary Currency */}
        <Grid item xs={12} md={6}>
          <Box sx={{ p: 1.75, borderRadius: 2, bgcolor: '#f8fafc', border: '1px solid #e2e8f0', opacity: form.enableDualCurrency ? 1 : 0.55 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.25 }}>
              <Typography variant="caption" fontWeight={800} color="#0f766e" sx={{ textTransform: 'uppercase' }}>
                Secondary Currency
              </Typography>
              <Chip size="small" label={`Preview: ${formatSecondaryAmount(2850000, form)}`} sx={{ bgcolor: '#ecfdf5', color: '#0f766e', fontWeight: 700 }} />
            </Box>
            <Grid container spacing={1.25}>
              <Grid item xs={6} sm={3}>
                <TextField fullWidth size="small" disabled={!form.enableDualCurrency} label="Code" placeholder="CDF" value={form.secondary?.code || ''} onChange={(e) => updateSecondary('code', e.target.value.toUpperCase())} />
              </Grid>
              <Grid item xs={6} sm={3}>
                <TextField fullWidth size="small" disabled={!form.enableDualCurrency} label="Symbol" placeholder="FC" value={form.secondary?.symbol || ''} onChange={(e) => updateSecondary('symbol', e.target.value)} />
              </Grid>
              <Grid item xs={6} sm={3}>
                <TextField fullWidth select size="small" disabled={!form.enableDualCurrency} label="Position" value={form.secondary?.position || 'before'} onChange={(e) => updateSecondary('position', e.target.value)}>
                  <MenuItem value="before">Before (FC 100)</MenuItem>
                  <MenuItem value="after">After (100 LBP)</MenuItem>
                </TextField>
              </Grid>
              <Grid item xs={6} sm={3}>
                <TextField fullWidth select size="small" disabled={!form.enableDualCurrency} label="Decimals" value={form.secondary?.decimals ?? 0} onChange={(e) => updateSecondary('decimals', Number(e.target.value))}>
                  <MenuItem value={0}>0 (FC / LBP)</MenuItem>
                  <MenuItem value={2}>2 (EUR / USD)</MenuItem>
                </TextField>
              </Grid>
            </Grid>
          </Box>
        </Grid>
      </Grid>

      <Divider sx={{ my: 1.75 }} />

      {/* Rate Labels + Save */}
      <Grid container spacing={1.5} alignItems="center">
        <Grid item xs={12} sm={3}>
          <TextField fullWidth size="small" label="Daily Rate Label" value={form.rateLabels?.dailyRateLabel || ''} onChange={(e) => updateRateLabel('dailyRateLabel', e.target.value)} />
        </Grid>
        <Grid item xs={12} sm={3}>
          <TextField fullWidth size="small" label="POS Rate Label" value={form.rateLabels?.posRateLabel || ''} onChange={(e) => updateRateLabel('posRateLabel', e.target.value)} />
        </Grid>
        <Grid item xs={12} sm={3}>
          <TextField fullWidth size="small" label="Payment Rate Label" value={form.rateLabels?.paymentRateLabel || ''} onChange={(e) => updateRateLabel('paymentRateLabel', e.target.value)} />
        </Grid>
        <Grid item xs={12} sm={3} sx={{ display: 'flex', justifyContent: 'flex-end' }}>
          <Button
            variant="contained"
            startIcon={saving ? <CircularProgress size={16} color="inherit" /> : <SaveIcon />}
            disabled={saving}
            onClick={handleSave}
            sx={{
              bgcolor: '#30368a',
              '&:hover': { bgcolor: '#202a5a' },
              textTransform: 'none',
              fontWeight: 700,
              borderRadius: 2,
            }}
          >
            {saving ? 'Saving...' : 'Save Currency Settings'}
          </Button>
        </Grid>
      </Grid>
    </Paper>
  );
}
