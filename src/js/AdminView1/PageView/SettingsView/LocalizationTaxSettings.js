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
  IconButton,
  Divider,
  Chip,
  Switch,
  FormControlLabel,
  MenuItem,
  CircularProgress,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import SaveIcon from '@mui/icons-material/Save';
import PublicIcon from '@mui/icons-material/Public';
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong';
import AccountBalanceWalletIcon from '@mui/icons-material/AccountBalanceWallet';
import { ENDPOINT_URL } from '../../../apiConfig';
import { broadcastCompanyProfileUpdated } from '../../../hooks/useCompanyProfile';

const COUNTRY_PRESETS = [
  {
    id: 'drc',
    label: 'DR Congo (DRC)',
    taxConfig: { enabled: true, label: 'TVA', defaultRate: 16, defaultMode: 'excluded' },
    registrationLabels: ['RCCM', 'ID NAT', 'ARSP'],
  },
  {
    id: 'lebanon',
    label: 'Lebanon',
    taxConfig: { enabled: true, label: 'VAT', defaultRate: 11, defaultMode: 'excluded' },
    registrationLabels: ['CR', 'MOF'],
  },
  {
    id: 'france',
    label: 'France',
    taxConfig: { enabled: true, label: 'TVA', defaultRate: 20, defaultMode: 'excluded' },
    registrationLabels: ['SIRET', 'TVA Intra'],
  },
  {
    id: 'uae',
    label: 'UAE',
    taxConfig: { enabled: true, label: 'VAT', defaultRate: 5, defaultMode: 'excluded' },
    registrationLabels: ['TRN', 'Trade License'],
  },
  {
    id: 'generic',
    label: 'International / Generic',
    taxConfig: { enabled: true, label: 'GST', defaultRate: 0, defaultMode: 'excluded' },
    registrationLabels: ['Company Reg #', 'Tax ID'],
  },
];

function deriveInitialRegFields(profile) {
  if (Array.isArray(profile?.registrationFields) && profile.registrationFields.length > 0) {
    return profile.registrationFields.slice(0, 4).map((f) => ({
      label: f?.label || '',
      value: f?.value || '',
    }));
  }
  const derived = [];
  if (profile?.rccm) derived.push({ label: 'RCCM', value: profile.rccm });
  if (profile?.natId) derived.push({ label: 'ID NAT', value: profile.natId });
  return derived.length > 0 ? derived : [{ label: 'Reg #', value: '' }];
}

export default function LocalizationTaxSettings({ profile, onSaved }) {
  const [saving, setSaving] = useState(false);
  const [registrationFields, setRegistrationFields] = useState(() => deriveInitialRegFields(profile));
  const [taxConfig, setTaxConfig] = useState({
    enabled: profile?.taxConfig?.enabled !== false,
    label: profile?.taxConfig?.label || 'TVA',
    defaultRate: profile?.taxConfig?.defaultRate ?? 16,
    defaultMode: profile?.taxConfig?.defaultMode === 'included' ? 'included' : 'excluded',
  });
  const [bankName, setBankName] = useState(profile?.bankName || '');
  const [entitled, setEntitled] = useState(profile?.entitled || '');
  const [bankAccount, setBankAccount] = useState(profile?.bankAccount || '');
  const [codeSwift, setCodeSwift] = useState(profile?.codeSwift || '');
  const [mobileMoneyDetails, setMobileMoneyDetails] = useState(
    Array.isArray(profile?.mobileMoneyDetails) ? profile.mobileMoneyDetails : []
  );
  const [extraPhones, setExtraPhones] = useState(
    Array.isArray(profile?.phones) ? profile.phones.join(', ') : ''
  );

  useEffect(() => {
    setRegistrationFields(deriveInitialRegFields(profile));
    setTaxConfig({
      enabled: profile?.taxConfig?.enabled !== false,
      label: profile?.taxConfig?.label || 'TVA',
      defaultRate: profile?.taxConfig?.defaultRate ?? 16,
      defaultMode: profile?.taxConfig?.defaultMode === 'included' ? 'included' : 'excluded',
    });
    setBankName(profile?.bankName || '');
    setEntitled(profile?.entitled || '');
    setBankAccount(profile?.bankAccount || '');
    setCodeSwift(profile?.codeSwift || '');
    setMobileMoneyDetails(Array.isArray(profile?.mobileMoneyDetails) ? profile.mobileMoneyDetails : []);
    setExtraPhones(Array.isArray(profile?.phones) ? profile.phones.join(', ') : '');
  }, [profile]);

  const applyPreset = (preset) => {
    setTaxConfig({ ...preset.taxConfig });
    setRegistrationFields((prev) =>
      preset.registrationLabels.map((lbl, idx) => ({
        label: lbl,
        value: prev[idx]?.value || '',
      }))
    );
    toast.info(`Applied ${preset.label} preset. Fill your registration values and click Save.`);
  };

  const handleRegChange = (idx, key, val) => {
    setRegistrationFields((prev) => prev.map((row, i) => (i === idx ? { ...row, [key]: val } : row)));
  };

  const handleAddRegField = () => {
    if (registrationFields.length >= 4) return;
    setRegistrationFields((prev) => [...prev, { label: '', value: '' }]);
  };

  const handleRemoveRegField = (idx) => {
    setRegistrationFields((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleMobileMoneyChange = (idx, key, val) => {
    setMobileMoneyDetails((prev) => prev.map((row, i) => (i === idx ? { ...row, [key]: val } : row)));
  };

  const handleAddMobileMoney = () => {
    if (mobileMoneyDetails.length >= 6) return;
    setMobileMoneyDetails((prev) => [...prev, { provider: '', accountName: '', accountNumber: '' }]);
  };

  const handleRemoveMobileMoney = (idx) => {
    setMobileMoneyDetails((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const cleanReg = registrationFields
        .slice(0, 4)
        .map((r) => ({ label: String(r.label || '').trim(), value: String(r.value || '').trim() }))
        .filter((r) => r.label || r.value);

      const cleanPhones = extraPhones
        .split(',')
        .map((p) => p.trim())
        .filter(Boolean)
        .slice(0, 6);

      const payload = {
        registrationFields: cleanReg,
        taxConfig: {
          enabled: Boolean(taxConfig.enabled),
          label: String(taxConfig.label || 'TVA').trim() || 'TVA',
          defaultRate: Math.min(100, Math.max(0, Number(taxConfig.defaultRate) || 0)),
          defaultMode: taxConfig.defaultMode === 'included' ? 'included' : 'excluded',
        },
        bankName: bankName.trim(),
        entitled: entitled.trim(),
        bankAccount: bankAccount.trim(),
        codeSwift: codeSwift.trim(),
        mobileMoneyDetails: mobileMoneyDetails
          .map((m) => ({
            provider: String(m.provider || '').trim(),
            accountName: String(m.accountName || '').trim(),
            accountNumber: String(m.accountNumber || '').trim(),
          }))
          .filter((m) => m.provider || m.accountNumber),
        phones: cleanPhones,
      };

      const res = await axios.put(`${ENDPOINT_URL}/companyProfile/localization-tax`, payload);
      const savedDoc = res?.data?.data || null;
      toast.success('Localization & Tax settings saved successfully!');
      broadcastCompanyProfileUpdated(savedDoc);
      if (typeof onSaved === 'function') onSaved(savedDoc);
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to save Localization & Tax settings.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Box>
      {/* Quick Country Presets */}
      <Paper elevation={0} sx={{ p: 2, mb: 2.5, borderRadius: 2.5, border: '1px solid #e2e8f0' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
          <PublicIcon sx={{ color: '#30368a', fontSize: 20 }} />
          <Typography variant="subtitle1" fontWeight={700} color="#0f172a">
            Quick Country Localization Presets
          </Typography>
        </Box>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
          Apply regional registration labels and tax defaults with one click, or customize manually below.
        </Typography>
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
          {COUNTRY_PRESETS.map((preset) => (
            <Chip
              key={preset.id}
              label={`${preset.label} (${preset.taxConfig.label} ${preset.taxConfig.defaultRate}%)`}
              onClick={() => applyPreset(preset)}
              variant="outlined"
              sx={{
                fontWeight: 600,
                borderColor: '#cbd5e1',
                '&:hover': { bgcolor: '#eef2ff', borderColor: '#30368a', color: '#30368a' },
              }}
            />
          ))}
        </Box>
      </Paper>

      <Grid container spacing={2.5}>
        {/* Legal Registration Fields (up to 4) */}
        <Grid item xs={12} md={6}>
          <Paper elevation={0} sx={{ p: 2.5, borderRadius: 2.5, border: '1px solid #e2e8f0', height: '100%' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1.5 }}>
              <Typography variant="subtitle1" fontWeight={700} color="#0f172a">
                Legal Registration Fields (Max 4)
              </Typography>
              <Button
                size="small"
                startIcon={<AddIcon />}
                onClick={handleAddRegField}
                disabled={registrationFields.length >= 4}
                sx={{ textTransform: 'none', fontWeight: 700, color: '#30368a' }}
              >
                Add Field
              </Button>
            </Box>
            <Typography variant="caption" color="text.secondary" display="block" sx={{ mb: 2 }}>
              Displayed automatically in the header of Invoices, Quotations, Payments, Reports, and PDFs (e.g. RCCM / ID NAT / ARSP for DRC, CR / MOF for Lebanon, SIRET for France).
            </Typography>
            {registrationFields.map((row, idx) => (
              <Box key={idx} sx={{ display: 'flex', gap: 1, mb: 1.5, alignItems: 'center' }}>
                <TextField
                  size="small"
                  label="Label"
                  placeholder="e.g. RCCM, CR, SIRET"
                  value={row.label}
                  onChange={(e) => handleRegChange(idx, 'label', e.target.value)}
                  sx={{ width: '38%' }}
                />
                <TextField
                  size="small"
                  label="Registration Value"
                  placeholder="Value / Number"
                  value={row.value}
                  onChange={(e) => handleRegChange(idx, 'value', e.target.value)}
                  sx={{ flexGrow: 1 }}
                />
                <IconButton
                  size="small"
                  color="error"
                  onClick={() => handleRemoveRegField(idx)}
                  aria-label="Remove registration field"
                >
                  <DeleteOutlineIcon fontSize="small" />
                </IconButton>
              </Box>
            ))}
          </Paper>
        </Grid>

        {/* Tax Configuration */}
        <Grid item xs={12} md={6}>
          <Paper elevation={0} sx={{ p: 2.5, borderRadius: 2.5, border: '1px solid #e2e8f0', height: '100%' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
              <ReceiptLongIcon sx={{ color: '#30368a', fontSize: 20 }} />
              <Typography variant="subtitle1" fontWeight={700} color="#0f172a">
                Tax Configuration
              </Typography>
            </Box>
            <FormControlLabel
              control={
                <Switch
                  checked={Boolean(taxConfig.enabled)}
                  onChange={(e) => setTaxConfig((prev) => ({ ...prev, enabled: e.target.checked }))}
                  color="primary"
                />
              }
              label="Enable Tax on Invoices, Quotations & POS"
              sx={{ mb: 1.5 }}
            />
            <Grid container spacing={1.5}>
              <Grid item xs={12} sm={4}>
                <TextField
                  fullWidth
                  size="small"
                  label="Tax Label"
                  placeholder="TVA / VAT / GST"
                  value={taxConfig.label}
                  onChange={(e) => setTaxConfig((prev) => ({ ...prev, label: e.target.value }))}
                />
              </Grid>
              <Grid item xs={12} sm={4}>
                <TextField
                  fullWidth
                  size="small"
                  type="number"
                  label="Default Rate (%)"
                  inputProps={{ min: 0, max: 100, step: 0.5 }}
                  value={taxConfig.defaultRate}
                  onChange={(e) => setTaxConfig((prev) => ({ ...prev, defaultRate: e.target.value }))}
                />
              </Grid>
              <Grid item xs={12} sm={4}>
                <TextField
                  fullWidth
                  select
                  size="small"
                  label="Default Mode"
                  value={taxConfig.defaultMode}
                  onChange={(e) => setTaxConfig((prev) => ({ ...prev, defaultMode: e.target.value }))}
                >
                  <MenuItem value="excluded">Tax Excluded</MenuItem>
                  <MenuItem value="included">Tax Included</MenuItem>
                </TextField>
              </Grid>
            </Grid>
            <Divider sx={{ my: 2 }} />
            <TextField
              fullWidth
              size="small"
              label="Additional Phone Numbers (comma-separated)"
              placeholder="+243 ..., +961 ..."
              value={extraPhones}
              onChange={(e) => setExtraPhones(e.target.value)}
            />
          </Paper>
        </Grid>

        {/* Bank & Mobile Money Payout Details */}
        <Grid item xs={12}>
          <Paper elevation={0} sx={{ p: 2.5, borderRadius: 2.5, border: '1px solid #e2e8f0' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1.5 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <AccountBalanceWalletIcon sx={{ color: '#30368a', fontSize: 20 }} />
                <Typography variant="subtitle1" fontWeight={700} color="#0f172a">
                  Bank &amp; Mobile Money Payout Details
                </Typography>
              </Box>
              <Button
                size="small"
                startIcon={<AddIcon />}
                onClick={handleAddMobileMoney}
                disabled={mobileMoneyDetails.length >= 6}
                sx={{ textTransform: 'none', fontWeight: 700, color: '#30368a' }}
              >
                Add Mobile Money / Wallet
              </Button>
            </Box>
            <Grid container spacing={1.5} sx={{ mb: 2 }}>
              <Grid item xs={12} sm={3}>
                <TextField fullWidth size="small" label="Bank Name" value={bankName} onChange={(e) => setBankName(e.target.value)} />
              </Grid>
              <Grid item xs={12} sm={3}>
                <TextField fullWidth size="small" label="Account Holder / Entitled" value={entitled} onChange={(e) => setEntitled(e.target.value)} />
              </Grid>
              <Grid item xs={12} sm={3}>
                <TextField fullWidth size="small" label="Account # / IBAN" value={bankAccount} onChange={(e) => setBankAccount(e.target.value)} />
              </Grid>
              <Grid item xs={12} sm={3}>
                <TextField fullWidth size="small" label="SWIFT / BIC Code" value={codeSwift} onChange={(e) => setCodeSwift(e.target.value)} />
              </Grid>
            </Grid>

            {mobileMoneyDetails.length > 0 && (
              <>
                <Divider sx={{ my: 1.5 }} />
                <Typography variant="caption" fontWeight={700} color="text.secondary" display="block" sx={{ mb: 1 }}>
                  Mobile Money &amp; Digital Wallets (M-Pesa, Airtel Money, Orange Money, Whish Money, etc.)
                </Typography>
                {mobileMoneyDetails.map((mm, idx) => (
                  <Box key={idx} sx={{ display: 'flex', gap: 1, mb: 1.25, alignItems: 'center' }}>
                    <TextField
                      size="small"
                      label="Provider"
                      placeholder="e.g. M-Pesa, Whish"
                      value={mm.provider}
                      onChange={(e) => handleMobileMoneyChange(idx, 'provider', e.target.value)}
                      sx={{ width: '28%' }}
                    />
                    <TextField
                      size="small"
                      label="Account Name"
                      value={mm.accountName}
                      onChange={(e) => handleMobileMoneyChange(idx, 'accountName', e.target.value)}
                      sx={{ width: '32%' }}
                    />
                    <TextField
                      size="small"
                      label="Phone / Wallet Number"
                      value={mm.accountNumber}
                      onChange={(e) => handleMobileMoneyChange(idx, 'accountNumber', e.target.value)}
                      sx={{ flexGrow: 1 }}
                    />
                    <IconButton size="small" color="error" onClick={() => handleRemoveMobileMoney(idx)}>
                      <DeleteOutlineIcon fontSize="small" />
                    </IconButton>
                  </Box>
                ))}
              </>
            )}

            <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 2 }}>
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
                  px: 3,
                }}
              >
                {saving ? 'Saving...' : 'Save Localization & Tax Settings'}
              </Button>
            </Box>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
}
