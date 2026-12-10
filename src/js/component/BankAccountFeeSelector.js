import React, { useEffect, useState } from 'react';
import {
  Box,
  Grid,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  TextField,
  Typography,
  Chip,
} from '@mui/material';
import AccountBalanceIcon from '@mui/icons-material/AccountBalance';
import { ENDPOINT_URL } from '../apiConfig';
import { cachedGet } from '../utils/apiCache';
import {
  computeClientBankFee,
  formatFeeRuleLabel,
  formatSupportedCurrenciesLabel,
  round2,
  safePosNum,
} from '../utils/bankFeeClientUtils';

/**
 * Reusable Account + Auto-Calculated Editable Bank Fee Selector (Rule 154)
 * Used across Payment (Deposit In), Daily Expense (Withdrawal Out), and Item Purchase (Withdrawal Out).
 */
function BankAccountFeeSelector({
  direction = 'withdrawal', // 'deposit' | 'withdrawal'
  allowCashDefault = true,
  label = 'Paid From Account',
  grossUSD = 0,
  grossFC = 0,
  selectedAccountId = '',
  selectedAccountName = '',
  bankFeeUSD = 0,
  bankFeeFC = 0,
  onChange, // ({ bankAccountId, bankAccountName, bankFeeUSD, bankFeeFC, bankFeeSnapshot })
}) {
  const [accounts, setAccounts] = useState([]);
  const [feeOverridden, setFeeOverridden] = useState(false);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      try {
        const res = await cachedGet(`${ENDPOINT_URL}/bank-accounts?activeOnly=true`);
        if (mounted && Array.isArray(res?.data?.data)) {
          setAccounts(res.data.data);
        }
      } catch (_) {}
    };
    load();
    return () => {
      mounted = false;
    };
  }, []);

  const currentAccount =
    accounts.find(
      (a) =>
        (selectedAccountId && String(a._id) === String(selectedAccountId)) ||
        (selectedAccountName &&
          String(a.name).toUpperCase() === String(selectedAccountName).toUpperCase())
    ) || null;

  // Auto-recompute fee when amount changes (unless user manually overrode fee)
  useEffect(() => {
    if (!currentAccount || feeOverridden) return;
    const calc = computeClientBankFee(currentAccount, direction, grossUSD, grossFC);
    if (
      Math.abs(safePosNum(bankFeeUSD) - calc.feeUSD) > 0.001 ||
      Math.abs(safePosNum(bankFeeFC) - calc.feeFC) > 0.001
    ) {
      onChange &&
        onChange({
          bankAccountId: String(currentAccount._id),
          bankAccountName: currentAccount.name,
          bankFeeUSD: calc.feeUSD,
          bankFeeFC: calc.feeFC,
          bankFeeSnapshot: calc.snapshot,
        });
    }
  }, [currentAccount?._id, direction, grossUSD, grossFC, feeOverridden]);

  const handleSelectAccount = (val) => {
    setFeeOverridden(false);
    if (!val || val === '__CASH__') {
      onChange &&
        onChange({
          bankAccountId: '',
          bankAccountName: allowCashDefault ? 'Physical Cash Box' : '',
          bankFeeUSD: 0,
          bankFeeFC: 0,
          bankFeeSnapshot: null,
        });
      return;
    }
    const acct = accounts.find((a) => String(a._id) === String(val));
    if (!acct) return;
    const calc = computeClientBankFee(acct, direction, grossUSD, grossFC);
    onChange &&
      onChange({
        bankAccountId: String(acct._id),
        bankAccountName: acct.name,
        bankFeeUSD: calc.feeUSD,
        bankFeeFC: calc.feeFC,
        bankFeeSnapshot: calc.snapshot,
      });
  };

  const handleManualFee = (field, raw) => {
    setFeeOverridden(true);
    const val = Math.max(0, parseFloat(raw) || 0);
    const nextUSD = field === 'usd' ? round2(val) : round2(safePosNum(bankFeeUSD));
    const nextFC = field === 'fc' ? round2(val) : round2(safePosNum(bankFeeFC));
    const baseCalc = currentAccount
      ? computeClientBankFee(currentAccount, direction, grossUSD, grossFC)
      : { snapshot: null };
    onChange &&
      onChange({
        bankAccountId: currentAccount ? String(currentAccount._id) : selectedAccountId,
        bankAccountName: currentAccount ? currentAccount.name : selectedAccountName,
        bankFeeUSD: nextUSD,
        bankFeeFC: nextFC,
        bankFeeSnapshot: baseCalc.snapshot
          ? { ...baseCalc.snapshot, overriddenUSD: nextUSD, overriddenFC: nextFC, manualOverride: true }
          : null,
      });
  };

  const selectValue = currentAccount
    ? String(currentAccount._id)
    : allowCashDefault
    ? '__CASH__'
    : '';

  const gUSD = safePosNum(grossUSD);
  const fUSD = safePosNum(bankFeeUSD);
  const fFC = safePosNum(bankFeeFC);
  const isDeposit = direction === 'deposit';

  return (
    <Box
      sx={{
        p: 1.5,
        borderRadius: '8px',
        bgcolor: currentAccount ? '#f5f3ff' : '#f8fafc',
        border: currentAccount ? '1px solid #c4b5fd' : '1px solid #e2e8f0',
      }}
    >
      <Grid container spacing={1.5} alignItems="center">
        <Grid item xs={12} sm={currentAccount ? 6 : 12}>
          <FormControl fullWidth size="small" sx={{ bgcolor: '#fff' }}>
            <InputLabel>{label}</InputLabel>
            <Select
              label={label}
              value={selectValue}
              onChange={(e) => handleSelectAccount(e.target.value)}
            >
              {allowCashDefault && (
                <MenuItem value="__CASH__">Physical Cash Box (Default)</MenuItem>
              )}
              {!allowCashDefault && (
                <MenuItem value="">
                  <em>Select Bank / Mobile Money Account...</em>
                </MenuItem>
              )}
              {accounts.map((acct) => (
                <MenuItem key={acct._id} value={String(acct._id)}>
                  {acct.name} ({formatSupportedCurrenciesLabel(acct.supportedCurrencies)} ·{' '}
                  {formatFeeRuleLabel(acct, direction)})
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Grid>

        {currentAccount && (
          <>
            <Grid item xs={6} sm={3}>
              <TextField
                fullWidth
                size="small"
                type="number"
                inputProps={{ step: '0.01', min: 0 }}
                label={isDeposit ? 'Deposit Fee ($)' : 'Withdrawal Fee ($)'}
                value={bankFeeUSD}
                onChange={(e) => handleManualFee('usd', e.target.value)}
                sx={{ bgcolor: '#fff' }}
              />
            </Grid>
            <Grid item xs={6} sm={3}>
              <TextField
                fullWidth
                size="small"
                type="number"
                inputProps={{ step: '1', min: 0 }}
                label={isDeposit ? 'Deposit Fee (FC)' : 'Withdrawal Fee (FC)'}
                value={bankFeeFC}
                onChange={(e) => handleManualFee('fc', e.target.value)}
                sx={{ bgcolor: '#fff' }}
              />
            </Grid>
            <Grid item xs={12}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                <Chip
                  size="small"
                  icon={<AccountBalanceIcon sx={{ fontSize: 15 }} />}
                  label={`${currentAccount.name} (${formatFeeRuleLabel(currentAccount, direction)})`}
                  sx={{ bgcolor: '#ede9fe', color: '#5b21b6', fontWeight: 700, fontSize: '11.5px' }}
                />
                {(fUSD > 0 || fFC > 0) && (
                  <Typography variant="caption" sx={{ color: '#4c1d95', fontWeight: 600 }}>
                    {isDeposit
                      ? `Client Credited: $${gUSD.toFixed(2)} | Auto BANK FEES: $${fUSD.toFixed(2)} | Net ${currentAccount.name} Deposit: $${Math.max(0, round2(gUSD - fUSD)).toFixed(2)}`
                      : `Outflow: $${gUSD.toFixed(2)} | Auto BANK FEES: $${fUSD.toFixed(2)} | Total ${currentAccount.name} Deduction: $${round2(gUSD + fUSD).toFixed(2)}`}
                  </Typography>
                )}
              </Box>
            </Grid>
          </>
        )}
      </Grid>
    </Box>
  );
}

export default BankAccountFeeSelector;
