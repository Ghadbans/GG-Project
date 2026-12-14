import React, { useEffect, useState, useMemo, useCallback } from 'react';
import {
  Modal,
  Box,
  Typography,
  IconButton,
  Grid,
  TextField,
  TableContainer,
  Chip,
  Button,
  MenuItem,
  Select,
  Alert,
  CircularProgress,
  Tooltip,
  Divider,
} from '@mui/material';
import {
  Add,
  Close,
  Delete as DeleteIcon,
  AccountBalance as BankIcon,
  PointOfSale as PosIcon,
  Payments as CashIcon,
  History as CarryForwardIcon,
  CheckCircle as MatchIcon,
  WarningAmber as VarianceIcon,
} from '@mui/icons-material';
import { DatePicker, LocalizationProvider } from '@mui/x-date-pickers';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import dayjs from 'dayjs';
import axios from 'axios';
import { v4 } from 'uuid';
import { toast } from 'react-toastify';
import { ENDPOINT_URL } from '../../../apiConfig';
import { cachedGet, invalidateCache } from '../../../utils/apiCache';

export const BANK_ACCOUNT_KEYWORDS = [
  'WHISH',
  'TMB',
  'SOFI',
  'RAWBANK',
  'BANK',
  'EQUITY',
  'ILLICOCASH',
  'MPESA',
  'AIRTEL',
  'ORANGE',
];

// Rule 169: Bank / Mobile Money balances are auto-calculated (Rate -> Bank & Mobile Money Accounts Manager).
// Today's Cash manually manages ONLY Physical Cash and POS floats.
export const ACCOUNT_TYPES = ['Physical Cash', 'POS'];
const ALL_KNOWN_ACCOUNT_TYPES = ['Physical Cash', 'POS', 'Bank / Mobile Money'];

export function isBankMobileRow(row) {
  return inferCashAccountType(row) === 'Bank / Mobile Money';
}

export const QUICK_PRESETS = [
  { label: '+ Physical Cash', accountType: 'Physical Cash', note: '' },
  { label: '+ POS Float', accountType: 'POS', note: 'POS' },
];

export const LEGACY_EXCLUDED_CARRY_FORWARD_NOTES = ['JUNIOR'];

export function isLegacyExcludedCarryForwardNote(note) {
  const upper = String(note || '').trim().toUpperCase();
  if (!upper) return false;
  return LEGACY_EXCLUDED_CARRY_FORWARD_NOTES.some(
    (kw) => upper === kw || new RegExp(`\\b${kw}\\b`, 'i').test(upper)
  );
}

export function buildEffectiveQuickPresets(_unusedBankAccounts = [], activePosTerminals = []) {
  const base = [{ label: '+ Physical Cash', accountType: 'Physical Cash', note: '' }];

  // Rule 161: Dynamically generate POS Float chips from active POS Terminals Manager stations
  const seenPos = new Set();
  if (Array.isArray(activePosTerminals) && activePosTerminals.length > 0) {
    activePosTerminals.forEach((term) => {
      if (term?.isActive === false) return;
      const tName = String(term?.name || '').trim().toUpperCase();
      if (!tName || seenPos.has(tName)) return;
      seenPos.add(tName);
      const shortSuffix = String(term?.shortLabel || tName.replace(/^POS[\s\-_]*/i, '') || '').trim().toUpperCase();
      const cashierNm = String(term?.cashierName || '').trim().toUpperCase();
      base.push({
        label: shortSuffix ? `+ POS FLOAT ${shortSuffix}` : `+ ${tName} FLOAT`,
        accountType: 'POS',
        note: cashierNm || tName,
        posTerminalId: String(term._id || ''),
        posTerminalName: tName,
        cashierName: cashierNm,
      });
    });
  } else {
    base.push({ label: '+ POS Float', accountType: 'POS', note: 'POS', posTerminalName: '' });
  }

  // Rule 169: Bank / Mobile Money chips intentionally removed (auto-calculated & locked).
  return base;
}

export function filterCarryForwardRows(rawAmount, activeBankAccounts = [], rate = 2300) {
  const hydrated = hydrateRowsForEdit(rawAmount);
  const activeMap = new Map();
  (Array.isArray(activeBankAccounts) ? activeBankAccounts : []).forEach((acct) => {
    if (acct?.isActive === false) return;
    const nm = String(acct?.name || '').trim().toUpperCase();
    if (nm) activeMap.set(nm, String(acct._id || ''));
  });

  const carried = [];
  const skippedNotes = [];

  (Array.isArray(rawAmount) ? rawAmount : []).forEach((raw) => {
    if (isBankMobileRow(raw)) {
      skippedNotes.push(String(raw?.note || 'BANK').trim().toUpperCase());
    }
  });

  hydrated.forEach((r) => {
    const noteUpper = String(r.note || '').trim().toUpperCase();
    if (isLegacyExcludedCarryForwardNote(noteUpper)) {
      skippedNotes.push(noteUpper);
      return;
    }
    if (activeMap.has(noteUpper) || r.accountType === 'Bank / Mobile Money') return; // auto-managed
    carried.push({
      ...r,
      idRow: v4(),
      bankAccountId: '',
      rate: rate || 2300,
    });
  });

  return { carried, skippedNotes };
}

export function parseCleanNumber(val) {
  if (val === null || val === undefined || val === '') return 0;
  if (typeof val === 'number') return Number.isFinite(val) ? val : 0;
  const cleaned = String(val).replace(/,/g, '').trim();
  if (!cleaned) return 0;
  const n = parseFloat(cleaned);
  return Number.isFinite(n) ? n : 0;
}

export function round2(n) {
  return Math.round((Number(n) || 0) * 100) / 100;
}

export function formatUSD(val) {
  const n = parseCleanNumber(val);
  const abs = Math.abs(n).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return n < 0 ? `-$ ${abs}` : `$ ${abs}`;
}

export function formatFC(val) {
  const n = parseCleanNumber(val);
  const abs = Math.abs(n).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return n < 0 ? `-FC ${abs}` : `FC ${abs}`;
}

export function inferCashAccountType(row) {
  if (!row || typeof row !== 'object') return 'Physical Cash';
  if (row.posTerminalId || row.posTerminalName) return 'POS';
  const explicit = String(row.accountType || '').trim();
  if (ALL_KNOWN_ACCOUNT_TYPES.includes(explicit)) return explicit;
  const noteUpper = String(row.note || '').trim().toUpperCase();
  if (noteUpper === 'POS' || noteUpper.startsWith('POS ')) return 'POS';
  if (
    BANK_ACCOUNT_KEYWORDS.some(
      (kw) =>
        noteUpper === kw ||
        noteUpper.startsWith(`${kw} `) ||
        noteUpper.includes(kw)
    )
  ) {
    return 'Bank / Mobile Money';
  }
  return 'Physical Cash';
}

export function computeDualCashSummary(rows) {
  const list = Array.isArray(rows) ? rows : [];
  let totalFC = 0;
  let totalUSD = 0;
  const buckets = {
    physicalCash: { fc: 0, usd: 0 },
    posFloat: { fc: 0, usd: 0 },
    bankMobile: { fc: 0, usd: 0 },
  };

  list.forEach((row) => {
    const fc = parseCleanNumber(row?.amountFC);
    const hasExplicitUsd =
      row?.amountUsd !== undefined &&
      row?.amountUsd !== null &&
      row?.amountUsd !== '';
    const usd = hasExplicitUsd
      ? parseCleanNumber(row.amountUsd)
      : fc === 0
      ? parseCleanNumber(row?.total)
      : 0;

    totalFC += fc;
    totalUSD += usd;

    const type = inferCashAccountType(row);
    if (type === 'POS') {
      buckets.posFloat.fc += fc;
      buckets.posFloat.usd += usd;
    } else if (type === 'Bank / Mobile Money') {
      buckets.bankMobile.fc += fc;
      buckets.bankMobile.usd += usd;
    } else {
      buckets.physicalCash.fc += fc;
      buckets.physicalCash.usd += usd;
    }
  });

  return {
    totalFC: round2(totalFC),
    totalUSD: round2(totalUSD),
    buckets: {
      physicalCash: {
        fc: round2(buckets.physicalCash.fc),
        usd: round2(buckets.physicalCash.usd),
      },
      posFloat: {
        fc: round2(buckets.posFloat.fc),
        usd: round2(buckets.posFloat.usd),
      },
      bankMobile: {
        fc: round2(buckets.bankMobile.fc),
        usd: round2(buckets.bankMobile.usd),
      },
    },
  };
}

function hydrateRowsForEdit(rawAmount) {
  if (!Array.isArray(rawAmount)) return [];
  // Rule 169: legacy manual Bank / Mobile Money rows are not editable here (auto-calculated).
  return rawAmount.filter((item) => !isBankMobileRow(item)).map((item) => {
    const fc = parseCleanNumber(item?.amountFC);
    const hasExplicitUsd =
      item?.amountUsd !== undefined &&
      item?.amountUsd !== null &&
      item?.amountUsd !== '';
    const usd = hasExplicitUsd
      ? parseCleanNumber(item.amountUsd)
      : fc === 0
      ? parseCleanNumber(item?.total)
      : 0;
    const accountType = inferCashAccountType(item);
    const posTerminalId = item?.posTerminalId ? String(item.posTerminalId).trim() : '';
    const posTerminalName = item?.posTerminalName ? String(item.posTerminalName).trim().toUpperCase() : '';
    const cashierName = item?.cashierName ? String(item.cashierName).trim().toUpperCase() : '';
    const note =
      accountType === 'POS' && !posTerminalName
        ? 'POS'
        : String(item?.note !== undefined && item?.note !== null ? item.note : (cashierName || posTerminalName || ''))
            .trim()
            .toUpperCase();
    return {
      idRow: item?.idRow || v4(),
      accountType,
      posTerminalId,
      posTerminalName,
      cashierName,
      bankAccountId: item?.bankAccountId || '',
      amountFC: fc === 0 ? '' : String(fc),
      amountUsd: usd === 0 ? '' : String(usd),
      rate: parseCleanNumber(item?.rate),
      note,
    };
  });
}

const modalBoxStyle = {
  position: 'absolute',
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  width: { xs: '96vw', md: 1040 },
  maxHeight: '92vh',
  overflowY: 'auto',
  bgcolor: '#ffffff',
  borderRadius: '12px',
  boxShadow: '0 20px 50px rgba(15, 23, 42, 0.28)',
  p: 3,
  outline: 'none',
};

function DailyCashModal({
  open,
  onClose,
  mode = 'create', // 'create' | 'edit'
  cashId = null,
  initialDate = null,
  dailyRate = 0,
  userName = '',
  allCashDocs = [],
  yesterdayRemaining = null, // Optional { fc, usd, dateLabel }
  onSaved,
  onSwitchToEdit,
}) {
  const [activeMode, setActiveMode] = useState(mode);
  const [activeCashId, setActiveCashId] = useState(cashId);
  const [cashDate, setCashDate] = useState(() =>
    initialDate ? dayjs(initialDate) : dayjs()
  );
  const [cashNumber, setCashNumber] = useState(1);
  const [rate, setRate] = useState(parseCleanNumber(dailyRate));
  const [rows, setRows] = useState([]);
  const [loadingDoc, setLoadingDoc] = useState(false);
  const [saving, setSaving] = useState(false);
  const [existingSameDayDoc, setExistingSameDayDoc] = useState(null);
  const [cashList, setCashList] = useState([]);
  const [computedPrevClosing, setComputedPrevClosing] = useState(null);
  const [dynamicBankAccounts, setDynamicBankAccounts] = useState([]);
  const [dynamicPosTerminals, setDynamicPosTerminals] = useState([]);

  // Sync mode/id/date when modal opens
  useEffect(() => {
    if (!open) {
      setRows([]);
      setExistingSameDayDoc(null);
      setSaving(false);
      return;
    }
    setActiveMode(mode);
    setActiveCashId(cashId);
    setCashDate(initialDate ? dayjs(initialDate) : dayjs());
  }, [open, mode, cashId, initialDate]);

  // Load daily rate + cash list + target edit document whenever modal opens
  useEffect(() => {
    if (!open) return;
    let mounted = true;

    const loadContext = async () => {
      setLoadingDoc(true);
      try {
        // 1. Daily rate (quietly preserved for ReportPos.js compatibility)
        let resolvedRate = parseCleanNumber(dailyRate);
        if (!resolvedRate) {
          try {
            const resRate = await axios.get(`${ENDPOINT_URL}/rate`);
            const rateList = resRate.data?.data || [];
            if (rateList.length > 0) {
              resolvedRate = parseCleanNumber(rateList[rateList.length - 1]?.rate);
            }
          } catch (_) {}
        }
        if (mounted) setRate(resolvedRate || 2300);

        // 2. Fresh cash list for duplicate-date guard & carry-forward
        let docs = Array.isArray(allCashDocs) && allCashDocs.length > 0 ? allCashDocs : [];
        if (docs.length === 0) {
          try {
            const resCash = await axios.get(`${ENDPOINT_URL}/cash`);
            docs = resCash.data?.data || [];
          } catch (_) {}
        }
        if (mounted) setCashList(docs);

        // 2b. Load active Bank & Mobile Money accounts (used only to block/skip auto-managed rows) + active POS Terminals
        try {
          const [resBanks, resPosTerms] = await Promise.all([
            axios.get(`${ENDPOINT_URL}/bank-accounts?activeOnly=true`).catch(() => null),
            axios.get(`${ENDPOINT_URL}/pos-terminals?activeOnly=true`).catch(() => null),
          ]);
          if (mounted) {
            setDynamicBankAccounts(
              Array.isArray(resBanks?.data?.data) ? resBanks.data.data : []
            );
            setDynamicPosTerminals(
              Array.isArray(resPosTerms?.data?.data) ? resPosTerms.data.data : []
            );
          }
        } catch (_) {
          if (mounted) {
            setDynamicBankAccounts([]);
            setDynamicPosTerminals([]);
          }
        }

        // 3. Edit mode: fetch authoritative fresh document by ID
        if (activeMode === 'edit' && activeCashId) {
          const resDoc = await axios.get(`${ENDPOINT_URL}/get-cash/${activeCashId}`);
          const doc = resDoc.data?.data;
          if (mounted && doc) {
            setCashDate(dayjs(doc.cashDate));
            setCashNumber(doc.cashNumber || 1);
            setRows(hydrateRowsForEdit(doc.amount));
          }
        } else {
          // Create mode: fetch next cashNumber
          try {
            const resLast = await axios.get(`${ENDPOINT_URL}/get-last-saved-cash`);
            const lastNum = parseInt(
              resLast.data?.data?.cashNumber || resLast.data?.cashNumber || 0,
              10
            );
            if (mounted) setCashNumber((isNaN(lastNum) ? 0 : lastNum) + 1);
          } catch (_) {
            if (mounted) setCashNumber(1);
          }
          if (mounted) {
            setRows([
              {
                idRow: v4(),
                accountType: 'Physical Cash',
                amountFC: '',
                amountUsd: '',
                rate: resolvedRate || 2300,
                note: '',
              },
            ]);
          }
        }
      } catch (err) {
        console.error('DailyCashModal load error:', err);
        toast.error('Failed to load cash record.');
      } finally {
        if (mounted) setLoadingDoc(false);
      }
    };

    loadContext();
    return () => {
      mounted = false;
    };
  }, [open, activeMode, activeCashId, dailyRate]);

  // Duplicate-date detection in create mode (always resets when date changes)
  useEffect(() => {
    if (!open || activeMode !== 'create') {
      setExistingSameDayDoc(null);
      return;
    }
    const targetDay = dayjs(cashDate).format('YYYY-MM-DD');
    const found = (cashList || []).find(
      (c) => dayjs(c.cashDate).format('YYYY-MM-DD') === targetDay
    );
    setExistingSameDayDoc(found || null);
  }, [open, activeMode, cashDate, cashList]);

  // Find most recent prior cash document (< selected cashDate) for carry-forward
  const previousCashDoc = useMemo(() => {
    const targetDay = dayjs(cashDate).format('YYYY-MM-DD');
    const prior = (cashList || [])
      .filter((c) => {
        const d = dayjs(c.cashDate).format('YYYY-MM-DD');
        return d < targetDay && String(c._id) !== String(activeCashId || '');
      })
      .sort((a, b) => new Date(b.cashDate) - new Date(a.cashDate));
    return prior.length > 0 ? prior[0] : null;
  }, [cashList, cashDate, activeCashId]);

  // Compute yesterday's exact live Closing REMAINING (Opening + Payments + POS - Expenses - Item Purchases - Payroll)
  useEffect(() => {
    if (!open || !previousCashDoc || yesterdayRemaining) {
      setComputedPrevClosing(null);
      return;
    }
    if (
      previousCashDoc.status === 'Close' &&
      (previousCashDoc.RemainingAmountFC !== undefined ||
        previousCashDoc.RemainingAmountUSD !== undefined)
    ) {
      setComputedPrevClosing({
        fc: parseCleanNumber(previousCashDoc.RemainingAmountFC),
        usd: parseCleanNumber(previousCashDoc.RemainingAmountUSD),
        dateLabel: dayjs(previousCashDoc.cashDate).format('DD/MM/YYYY'),
        source: 'Closing Remaining',
      });
      return;
    }

    let mounted = true;
    const prevIso = dayjs(previousCashDoc.cashDate).format('YYYY-MM-DD');
    const prevOpening = computeDualCashSummary(previousCashDoc.amount);

    const computePrevDayClosing = async () => {
      try {
        const [expRes, payRes, posRes, prRes, ipRes] = await Promise.all([
          cachedGet(`${ENDPOINT_URL}/expense`),
          cachedGet(`${ENDPOINT_URL}/payment`),
          cachedGet(`${ENDPOINT_URL}/pos`),
          cachedGet(`${ENDPOINT_URL}/payRoll`),
          axios.get(`${ENDPOINT_URL}/itemPurchase?targetDate=${prevIso}`),
        ]);
        if (!mounted) return;

        // 1. Expenses on prevIso (Rule 160: exclude auto-posted bank fees and bank-paid expenses from physical cash)
        let expFC = 0;
        let expUSD = 0;
        (expRes?.data?.data || []).forEach((e) => {
          if (dayjs(e?.expenseDate).format('YYYY-MM-DD') !== prevIso) return;
          if (e?.isAutoBankFee || e?.paidFromAccountId) return;
          const amt = parseFloat(e?.amount) || 0;
          const tot = parseFloat(e?.total) || 0;
          if (amt > 0) expFC += amt;
          else expUSD += tot;
        });

        // 2. Payments on prevIso (exclude Credit-Account, Voided & Bank Transfer from physical cash; exact same logic as VIEW PER DAY)
        let payNetFC = 0;
        let payNetUSD = 0;
        (payRes?.data?.data || []).forEach((row) => {
          if (row?.modes === 'Credit-Account' || row?.status === 'Voided' || row?.modes === 'Bank Transfer') return;
          if (dayjs(row?.paymentDate).format('YYYY-MM-DD') !== prevIso) return;
          const pFC = parseFloat(row?.PaymentReceivedFC) || 0;
          const pUSD = parseFloat(row?.PaymentReceivedUSD) || 0;
          const rFC = parseFloat(row?.returnFC) || 0;
          const rUSD = parseFloat(row?.returnUSD) || 0;
          const rem = parseFloat(row?.remaining) || 0;
          const amt = parseFloat(row?.amount) || 0;

          if (row?.transactionType === 'Refund') {
            const refundFC = pFC > 0 ? pFC : 0;
            const refundUSD = pUSD > 0 ? pUSD : (refundFC > 0 ? 0 : (amt > 0 ? amt : 0));
            payNetUSD -= refundUSD;
            payNetFC -= refundFC;
            return;
          }
          let gUSD = pUSD;
          let gFC = pFC;
          let extraUSD = 0;
          if (row?.excessAction === 'Return') {
            if (row?.modes === 'Cash' && amt > 0) {
              gUSD = Math.max(pUSD + rUSD, amt);
            } else {
              gUSD = pUSD + rUSD;
              gFC = pFC + rFC;
            }
          } else if (row?.reason === 'Customer Credit') {
            if (pUSD === 0 && pFC === 0) gUSD = rem > 0 ? rem : amt;
          } else {
            if (gUSD === 0 && gFC === 0 && amt > 0) gUSD = amt;
            if (rem > 0) extraUSD = rem;
          }
          payNetFC += gFC - rFC;
          payNetUSD += gUSD + extraUSD - rUSD;
        });

        // 3. POS Net on prevIso (Rule 161: exclude Void/Decline & attribute dated refunds to refund day)
        let posNetFC = 0;
        let posNetUSD = 0;
        (posRes?.data?.data || []).forEach((row) => {
          const st = String(row?.status || '').trim().toLowerCase();
          if (st === 'void' || st === 'voided' || st === 'decline') return;
          const isSaleDay = dayjs(row?.invoiceDate).format('YYYY-MM-DD') === prevIso;
          if (isSaleDay) {
            posNetFC += (parseFloat(row?.totalFC) || 0) - (parseFloat(row?.creditFC) || 0);
            posNetUSD += (parseFloat(row?.totalUSD) || 0) - (parseFloat(row?.creditUsd) || 0);
          }
          if (Array.isArray(row?.refunds) && row.refunds.length > 0) {
            row.refunds.forEach((rf) => {
              if (dayjs(rf?.date).format('YYYY-MM-DD') === prevIso) {
                posNetFC -= parseFloat(rf?.cashFC) || 0;
                posNetUSD -= parseFloat(rf?.cashUSD) || 0;
              }
            });
          } else if (isSaleDay) {
            posNetFC -= parseFloat(row?.refundedCashFC) || 0;
            posNetUSD -= parseFloat(row?.refundedCashUSD) || 0;
          }
        });

        // 4. Payroll Paid on prevIso
        let prFC = 0;
        let prUSD = 0;
        (prRes?.data?.data || []).forEach((row) => {
          if (row?.status !== 'Paid') return;
          if (dayjs(row?.payDate).format('YYYY-MM-DD') !== prevIso) return;
          prFC += parseFloat(row?.amountPayFC) || 0;
          prUSD += parseFloat(row?.amountPayUSD) || 0;
        });

        // 5. Item Purchase payments on prevIso
        let ipFC = 0;
        let ipUSD = 0;
        (ipRes?.data?.data || []).forEach((item) => {
          if (Array.isArray(item?.payments) && item.payments.length > 0) {
            item.payments.forEach((pmt) => {
              if (dayjs(pmt?.date).format('YYYY-MM-DD') === prevIso) {
                ipUSD += parseFloat(pmt?.amount) || 0;
                ipFC += parseFloat(pmt?.amountFC) || 0;
              }
            });
          } else if (
            (item?.isPaid || item?.status === 'Paid') &&
            dayjs(item?.itemPurchaseDate).format('YYYY-MM-DD') === prevIso
          ) {
            ipUSD += parseFloat(item?.totalUSD ?? item?.total ?? 0) || 0;
            ipFC += parseFloat(item?.totalFC ?? 0) || 0;
          }
        });

        const remFC = round2(prevOpening.totalFC + payNetFC + posNetFC - expFC - ipFC - prFC);
        const remUSD = round2(prevOpening.totalUSD + payNetUSD + posNetUSD - expUSD - ipUSD - prUSD);
        if (mounted) {
          setComputedPrevClosing({
            fc: remFC,
            usd: remUSD,
            dateLabel: dayjs(previousCashDoc.cashDate).format('DD/MM/YYYY'),
            source: 'Closing Remaining',
          });
        }
      } catch (err) {
        console.error('Error computing previous day closing remaining:', err);
      }
    };

    computePrevDayClosing();
    return () => {
      mounted = false;
    };
  }, [open, previousCashDoc, yesterdayRemaining]);

  const effectiveYesterday = useMemo(() => {
    if (
      yesterdayRemaining &&
      (yesterdayRemaining.fc !== undefined || yesterdayRemaining.usd !== undefined)
    ) {
      return yesterdayRemaining;
    }
    if (computedPrevClosing) return computedPrevClosing;
    if (!previousCashDoc) return null;
    if (
      previousCashDoc.status === 'Close' &&
      (previousCashDoc.RemainingAmountFC !== undefined ||
        previousCashDoc.RemainingAmountUSD !== undefined)
    ) {
      return {
        fc: parseCleanNumber(previousCashDoc.RemainingAmountFC),
        usd: parseCleanNumber(previousCashDoc.RemainingAmountUSD),
        dateLabel: dayjs(previousCashDoc.cashDate).format('DD/MM/YYYY'),
        source: 'Closing Remaining',
      };
    }
    return null;
  }, [yesterdayRemaining, computedPrevClosing, previousCashDoc]);

  const summary = useMemo(() => computeDualCashSummary(rows), [rows]);

  const variance = useMemo(() => {
    if (!effectiveYesterday) return null;
    return {
      fc: round2(summary.totalFC - parseCleanNumber(effectiveYesterday.fc)),
      usd: round2(summary.totalUSD - parseCleanNumber(effectiveYesterday.usd)),
    };
  }, [effectiveYesterday, summary]);

  const effectivePresets = useMemo(
    () => buildEffectiveQuickPresets(dynamicBankAccounts, dynamicPosTerminals),
    [dynamicBankAccounts, dynamicPosTerminals]
  );

  const addPresetRow = useCallback(
    (preset) => {
      setRows((prev) => [
        ...prev,
        {
          idRow: v4(),
          accountType: preset.accountType,
          bankAccountId: preset.bankAccountId || '',
          posTerminalId: preset.posTerminalId || '',
          posTerminalName: preset.posTerminalName || '',
          cashierName: preset.cashierName || '',
          amountFC: '',
          amountUsd: '',
          rate: rate || 2300,
          note:
            preset.accountType === 'POS' && !preset.posTerminalName
              ? 'POS'
              : preset.note,
        },
      ]);
    },
    [rate]
  );

  const handleCarryForwardRows = useCallback(() => {
    if (!previousCashDoc || !Array.isArray(previousCashDoc.amount)) {
      toast.info('No previous day cash entries found to carry forward.');
      return;
    }
    const { carried, skippedNotes } = filterCarryForwardRows(
      previousCashDoc.amount,
      dynamicBankAccounts,
      rate || 2300
    );
    const finalRows =
      carried.length > 0
        ? carried
        : [
            {
              idRow: v4(),
              accountType: 'Physical Cash',
              amountFC: '',
              amountUsd: '',
              rate: rate || 2300,
              note: '',
            },
          ];
    setRows(finalRows);
    const skippedSuffix =
      skippedNotes.length > 0
        ? ` (skipped legacy row${skippedNotes.length > 1 ? 's' : ''}: ${skippedNotes.join(', ')})`
        : '';
    toast.success(
      `Loaded ${carried.length} account row(s) from ${dayjs(
        previousCashDoc.cashDate
      ).format('DD/MM/YYYY')}${skippedSuffix}. Update physical counts and save.`
    );
  }, [previousCashDoc, dynamicBankAccounts, rate]);

  const handleRowChange = (index, field, rawValue) => {
    setRows((prev) => {
      const next = [...prev];
      const current = { ...next[index] };

      if (field === 'amountFC' || field === 'amountUsd') {
        // Allow digits, single decimal point, and strip commas/spaces
        const cleaned = String(rawValue)
          .replace(/,/g, '')
          .replace(/[^0-9.]/g, '');
        current[field] = cleaned;
      } else if (field === 'accountType') {
        current.accountType = rawValue;
        // CRITICAL (ReportPos.js): POS bucket MUST set exact note === "POS" when no cashier assigned
        if (rawValue === 'POS') {
          if (!current.note) current.note = 'POS';
          current.bankAccountId = '';
        } else {
          current.posTerminalId = '';
          current.posTerminalName = '';
          if (current.note === 'POS') current.note = '';
          if (rawValue !== 'Bank / Mobile Money') {
            current.bankAccountId = '';
          }
        }
      } else if (field === 'note') {
        const upper = String(rawValue || '').toUpperCase();
        current.note = upper;
        // Auto-sync bucket if user types POS or an active registered Bank / Mobile Money account name
        const trimmed = upper.trim();
        const matchedActiveBank = (dynamicBankAccounts || []).find(
          (acct) => String(acct?.name || '').trim().toUpperCase() === trimmed
        );
        if (trimmed === 'POS') {
          current.accountType = 'POS';
          current.bankAccountId = '';
        } else if (
          matchedActiveBank ||
          BANK_ACCOUNT_KEYWORDS.some((kw) => trimmed === kw || trimmed.startsWith(`${kw} `))
        ) {
          toast.warning(
            'Bank / Mobile Money balances are auto-calculated. Manage them in Finance → Bank & Mobile Money Accounts Manager.'
          );
          current.note = '';
        }
      }

      current.rate = rate || 2300;
      next[index] = current;
      return next;
    });
  };

  const handleDeleteRow = (idRow) => {
    setRows((prev) => prev.filter((r) => r.idRow !== idRow));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (rows.length === 0) {
      toast.warning('Please add at least one cash or account row.');
      return;
    }
    if (activeMode === 'create' && existingSameDayDoc) {
      toast.warning(
        `A cash sheet already exists for ${dayjs(cashDate).format(
          'DD/MM/YYYY'
        )}. Click "Edit Existing Sheet" instead.`
      );
      return;
    }

    const blockedBank = rows.find((r) => isBankMobileRow(r));
    if (blockedBank) {
      toast.error(
        'Bank / Mobile Money rows are not allowed in Today\'s Cash (auto-calculated in Finance → Bank & Mobile Money Accounts Manager).'
      );
      return;
    }

    setSaving(true);
    const normalizedAmount = rows.map((r) => {
      const fc = round2(parseCleanNumber(r.amountFC));
      const usd = round2(parseCleanNumber(r.amountUsd));
      const acctType = inferCashAccountType(r);
      const posTerminalName = r.posTerminalName ? String(r.posTerminalName).trim().toUpperCase() : '';
      const posTerminalId = r.posTerminalId ? String(r.posTerminalId).trim() : '';
      const cashierName = r.cashierName ? String(r.cashierName).trim().toUpperCase() : '';
      const note =
        acctType === 'POS' && !posTerminalName
          ? 'POS'
          : String(r.note || cashierName || posTerminalName || '').trim().toUpperCase();
      return {
        idRow: r.idRow || v4(),
        accountType: acctType,
        ...(r.bankAccountId ? { bankAccountId: r.bankAccountId } : {}),
        ...(posTerminalId ? { posTerminalId } : {}),
        ...(posTerminalName ? { posTerminalName } : {}),
        ...(cashierName ? { cashierName } : {}),
        amountFC: fc,
        amountUsd: usd,
        rate: rate || 2300,
        // Strictly USD on row total — NEVER convert FC/rate into USD
        total: usd,
        note,
      };
    });

    const finalTotals = computeDualCashSummary(normalizedAmount);

    try {
      let savedDoc = null;
      if (activeMode === 'edit' && activeCashId) {
        const payload = {
          cashDate: dayjs(cashDate).toDate(),
          rate: rate || 2300,
          totalCashFC: finalTotals.totalFC,
          totalCashUSD: finalTotals.totalUSD,
          totalCash: finalTotals.totalUSD,
          amount: normalizedAmount,
          updateS: false,
        };
        const res = await axios.put(
          `${ENDPOINT_URL}/update-cash/${activeCashId}`,
          payload
        );
        savedDoc = res.data?.data || { _id: activeCashId, ...payload };
        toast.success(
          `Today's Cash updated (${formatFC(finalTotals.totalFC)} | ${formatUSD(
            finalTotals.totalUSD
          )})`
        );
      } else {
        const createMeta = {
          person: userName || 'Admin',
          cashNumber: 'C-00' + cashNumber,
          dateComment: dayjs(cashDate).format('DD/MM/YYYY'),
        };
        const payload = {
          cashDate: dayjs(cashDate).toDate(),
          cashNumber,
          rate: rate || 2300,
          totalCashFC: finalTotals.totalFC,
          totalCashUSD: finalTotals.totalUSD,
          totalCash: finalTotals.totalUSD,
          amount: normalizedAmount,
          Create: createMeta,
          synced: false,
        };
        const res = await axios.post(`${ENDPOINT_URL}/create-cash`, payload);
        savedDoc = res.data?.data;
        if (savedDoc?._id) {
          try {
            await axios.post(`${ENDPOINT_URL}/create-notification`, {
              idInfo: savedDoc._id,
              person: `${userName || 'Admin'} Created `,
              reason: `Todays Cash / Cash-${savedDoc.cashNumber || cashNumber}`,
              dateNotification: new Date(),
            });
          } catch (_) {}
        }
        toast.success(
          `Today's Cash saved (${formatFC(finalTotals.totalFC)} | ${formatUSD(
            finalTotals.totalUSD
          )})`
        );
      }

      invalidateCache('/cash');
      if (onSaved) await onSaved(savedDoc);
      onClose();
    } catch (err) {
      if (err?.response?.status === 409 && err?.response?.data?.existingId) {
        toast.warning(
          "Today's cash already exists for this date. Opening existing record..."
        );
        setActiveMode('edit');
        setActiveCashId(err.response.data.existingId);
      } else {
        console.error('DailyCashModal save error:', err);
        toast.error(
          err?.response?.data?.message || 'Failed to save Today\'s Cash.'
        );
      }
    } finally {
      setSaving(false);
    }
  };

  const renderVarianceChip = (label, val, formatter) => {
    const isExact = Math.abs(val) < 0.01;
    const isOver = val > 0;
    return (
      <Chip
        size="small"
        icon={isExact ? <MatchIcon /> : <VarianceIcon />}
        label={
          isExact
            ? `${label}: Exact Match`
            : `${label}: ${isOver ? '+' : ''}${formatter(val)} (${
                isOver ? 'Over' : 'Short'
              })`
        }
        sx={{
          fontWeight: 700,
          fontSize: '12px',
          bgcolor: isExact ? '#dcfce7' : isOver ? '#dbeafe' : '#fee2e2',
          color: isExact ? '#166534' : isOver ? '#1e40af' : '#991b1b',
        }}
      />
    );
  };

  return (
    <Modal disableEnforceFocus disableRestoreFocus open={open} onClose={onClose} aria-labelledby="daily-cash-modal-title">
      <Box sx={modalBoxStyle}>
        {/* Header */}
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            pb: 1.5,
            mb: 2,
            borderBottom: '2px solid #1e3a8a',
          }}
        >
          <Box>
            <Typography
              id="daily-cash-modal-title"
              variant="h6"
              sx={{ fontWeight: 800, color: '#1e3a8a', lineHeight: 1.2 }}
            >
              {activeMode === 'edit' ? "Edit Today's Cash" : "Create Today's Cash"}
            </Typography>
            <Typography variant="caption" sx={{ color: '#64748b' }}>
              FC and USD are tracked strictly separately — never converted or merged.
              Use bucket <strong>POS</strong> (note <code>POS</code>) to feed POS Daily Report.
            </Typography>
          </Box>
          <IconButton onClick={onClose} size="small">
            <Close sx={{ color: '#1e3a8a' }} />
          </IconButton>
        </Box>

        {loadingDoc ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
            <CircularProgress />
          </Box>
        ) : (
          <form onSubmit={handleSubmit}>
            {/* Top Date + Carry Forward Controls */}
            <Grid container spacing={2} alignItems="center" sx={{ mb: 1.5 }}>
              <Grid item xs={12} sm={4}>
                <LocalizationProvider dateAdapter={AdapterDayjs}>
                  <DatePicker
                    label="Cash Date"
                    value={dayjs(cashDate)}
                    onChange={(newDate) => setCashDate(newDate)}
                    format="DD/MM/YYYY"
                    slotProps={{
                      textField: { size: 'small', fullWidth: true },
                    }}
                  />
                </LocalizationProvider>
              </Grid>
              <Grid
                item
                xs={12}
                sm={8}
                sx={{
                  display: 'flex',
                  justifyContent: { xs: 'flex-start', sm: 'flex-end' },
                  gap: 1,
                  flexWrap: 'wrap',
                }}
              >
                {previousCashDoc && (
                  <Button
                    variant="outlined"
                    size="small"
                    startIcon={<CarryForwardIcon />}
                    onClick={handleCarryForwardRows}
                    sx={{
                      textTransform: 'none',
                      fontWeight: 600,
                      borderColor: '#1e3a8a',
                      color: '#1e3a8a',
                    }}
                  >
                    Carry Forward Accounts ({dayjs(previousCashDoc.cashDate).format('DD/MM')})
                  </Button>
                )}
                <Chip
                  size="small"
                  label={`${rows.length} row${rows.length === 1 ? '' : 's'}`}
                  sx={{ fontWeight: 700, bgcolor: '#f1f5f9', color: '#334155' }}
                />
              </Grid>
            </Grid>

            {/* Duplicate Date Warning */}
            {activeMode === 'create' && existingSameDayDoc && (
              <Alert
                severity="warning"
                sx={{ mb: 1.5 }}
                action={
                  <Button
                    color="inherit"
                    size="small"
                    variant="outlined"
                    onClick={() => {
                      if (onSwitchToEdit) {
                        onSwitchToEdit(existingSameDayDoc._id);
                      } else {
                        setActiveMode('edit');
                        setActiveCashId(existingSameDayDoc._id);
                      }
                    }}
                  >
                    Edit Existing Sheet
                  </Button>
                }
              >
                A Today&apos;s Cash sheet (C-00{existingSameDayDoc.cashNumber}) already exists for{' '}
                <strong>{dayjs(cashDate).format('DD/MM/YYYY')}</strong>. Edit the existing sheet
                instead of creating a duplicate.
              </Alert>
            )}

            {/* Yesterday Reconciliation & Over/Short Variance Banner */}
            {effectiveYesterday && variance && (
              <Box
                sx={{
                  mb: 1.5,
                  p: 1.25,
                  borderRadius: '8px',
                  bgcolor: '#f8fafc',
                  border: '1px solid #cbd5e1',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: 1,
                }}
              >
                <Typography variant="body2" sx={{ color: '#334155' }}>
                  <strong>
                    Prior ({effectiveYesterday.dateLabel}
                    {effectiveYesterday.source ? ` · ${effectiveYesterday.source}` : ''}):
                  </strong>{' '}
                  {formatFC(effectiveYesterday.fc)} &nbsp;|&nbsp;{' '}
                  {formatUSD(effectiveYesterday.usd)}
                </Typography>
                <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                  {renderVarianceChip('FC Variance', variance.fc, formatFC)}
                  {renderVarianceChip('USD Variance', variance.usd, formatUSD)}
                </Box>
              </Box>
            )}

            {/* Quick-Add Account / Bucket Pills */}
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 0.75,
                flexWrap: 'wrap',
                mb: 1.5,
              }}
            >
              <Typography
                variant="caption"
                sx={{ fontWeight: 700, color: '#475569', mr: 0.5 }}
              >
                Quick Add:
              </Typography>
              {effectivePresets.map((preset) => (
                <Chip
                  key={preset.label}
                  label={preset.label}
                  size="small"
                  clickable
                  onClick={() => addPresetRow(preset)}
                  sx={{
                    fontWeight: 600,
                    fontSize: '11.5px',
                    bgcolor:
                      preset.accountType === 'POS'
                        ? '#dcfce7'
                        : preset.accountType === 'Bank / Mobile Money'
                        ? '#ede9fe'
                        : '#e0f2fe',
                    color:
                      preset.accountType === 'POS'
                        ? '#166534'
                        : preset.accountType === 'Bank / Mobile Money'
                        ? '#5b21b6'
                        : '#0369a1',
                    '&:hover': { opacity: 0.85 },
                  }}
                />
              ))}
              <Chip
                size="small"
                label="Bank / Mobile Money: Auto-Calculated (Locked)"
                sx={{ bgcolor: '#ede9fe', color: '#5b21b6', fontWeight: 700, fontSize: '11px' }}
              />
              <Typography variant="caption" sx={{ color: '#64748b', fontStyle: 'italic' }}>
                Managed in Finance &rarr; Bank &amp; Mobile Money Accounts Manager
              </Typography>
            </Box>

            {/* Auto-Sizing Scrollable Entries Table (all 7+ rows visible cleanly) */}
            <TableContainer
              sx={{
                minHeight: 240,
                maxHeight: 400,
                overflowY: 'auto',
                border: '1px solid #e2e8f0',
                borderRadius: '8px',
                mb: 2,
              }}
            >
              <table
                style={{
                  width: '100%',
                  borderCollapse: 'collapse',
                  fontSize: '13px',
                }}
              >
                <thead>
                  <tr
                    style={{
                      backgroundColor: '#1e3a8a',
                      color: '#ffffff',
                      position: 'sticky',
                      top: 0,
                      zIndex: 2,
                    }}
                  >
                    <th style={{ padding: '8px 6px', width: 38, textAlign: 'center' }}>#</th>
                    <th style={{ padding: '8px 8px', width: 185, textAlign: 'left' }}>
                      Bucket / Account
                    </th>
                    <th style={{ padding: '8px 8px', width: 155, textAlign: 'left' }}>
                      Amount (FC)
                    </th>
                    <th style={{ padding: '8px 8px', width: 155, textAlign: 'left' }}>
                      Amount ($)
                    </th>
                    <th style={{ padding: '8px 8px', textAlign: 'left' }}>
                      Description / Note
                    </th>
                    <th style={{ padding: '8px 6px', width: 46, textAlign: 'center' }}>
                      Del
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row, i) => {
                    const isPos = row.accountType === 'POS';
                    return (
                      <tr
                        key={row.idRow}
                        style={{
                          borderBottom: '1px solid #e2e8f0',
                          backgroundColor: isPos
                            ? '#f0fdf4'
                            : row.accountType === 'Bank / Mobile Money'
                            ? '#faf5ff'
                            : '#ffffff',
                        }}
                      >
                        <td
                          style={{
                            padding: '6px',
                            textAlign: 'center',
                            fontWeight: 700,
                            color: '#64748b',
                          }}
                        >
                          {i + 1}
                        </td>
                        <td style={{ padding: '6px' }}>
                          <Select
                            size="small"
                            fullWidth
                            value={row.accountType}
                            onChange={(e) =>
                              handleRowChange(i, 'accountType', e.target.value)
                            }
                            sx={{ bgcolor: '#fff', fontSize: '12.5px' }}
                          >
                            {ACCOUNT_TYPES.map((t) => (
                              <MenuItem key={t} value={t} sx={{ fontSize: '12.5px' }}>
                                {t}
                              </MenuItem>
                            ))}
                          </Select>
                        </td>
                        <td style={{ padding: '6px' }}>
                          <TextField
                            size="small"
                            fullWidth
                            name="amountFC"
                            value={row.amountFC}
                            placeholder="0.00"
                            onChange={(e) =>
                              handleRowChange(i, 'amountFC', e.target.value)
                            }
                            sx={{ bgcolor: '#fff' }}
                            inputProps={{ style: { textAlign: 'right' } }}
                          />
                        </td>
                        <td style={{ padding: '6px' }}>
                          <TextField
                            size="small"
                            fullWidth
                            name="amountUsd"
                            value={row.amountUsd}
                            placeholder="0.00"
                            onChange={(e) =>
                              handleRowChange(i, 'amountUsd', e.target.value)
                            }
                            sx={{ bgcolor: '#fff' }}
                            inputProps={{ style: { textAlign: 'right' } }}
                          />
                        </td>
                        <td style={{ padding: '6px' }}>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <TextField
                              size="small"
                              fullWidth
                              required
                              name="note"
                              value={isPos && !row.posTerminalName ? 'POS' : row.note}
                              disabled={isPos && !row.posTerminalName}
                              placeholder={isPos ? 'Cashier Name (e.g. MARIE)' : 'e.g. Cash Box, or select an active Bank / Mobile Money chip above'}
                              onChange={(e) =>
                                handleRowChange(i, 'note', e.target.value)
                              }
                              sx={{ bgcolor: isPos && !row.posTerminalName ? '#dcfce7' : '#fff' }}
                            />
                            {isPos && (
                              <Tooltip title={row.posTerminalName ? `Linked to ${row.posTerminalName} in POS Report -> DAILY REPORT` : "Exact note 'POS' automatically feeds POS Report -> DAILY REPORT"}>
                                <Chip
                                  size="small"
                                  icon={<PosIcon sx={{ fontSize: 14 }} />}
                                  label={row.posTerminalName ? `${row.posTerminalName} LINKED` : 'POS Linked'}
                                  sx={{
                                    bgcolor: '#16a34a',
                                    color: '#fff',
                                    fontWeight: 700,
                                    fontSize: '10.5px',
                                    flexShrink: 0,
                                  }}
                                />
                              </Tooltip>
                            )}
                          </Box>
                        </td>
                        <td style={{ padding: '6px', textAlign: 'center' }}>
                          <Tooltip title="Remove row">
                            <IconButton
                              size="small"
                              onClick={() => handleDeleteRow(row.idRow)}
                            >
                              <DeleteIcon sx={{ color: '#dc2626', fontSize: 19 }} />
                            </IconButton>
                          </Tooltip>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </TableContainer>

            {/* Dual-Currency & 3-Bucket Summary Footer */}
            <Box
              sx={{
                p: 2,
                borderRadius: '10px',
                bgcolor: '#f8fafc',
                border: '1px solid #cbd5e1',
                mb: 2,
              }}
            >
              <Grid container spacing={2} alignItems="center">
                <Grid item xs={12} md={4}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <CashIcon sx={{ color: '#0369a1', fontSize: 20 }} />
                    <Box>
                      <Typography variant="caption" sx={{ color: '#64748b', fontWeight: 700 }}>
                        PHYSICAL CASH BOX
                      </Typography>
                      <Typography variant="body2" sx={{ fontWeight: 700, color: '#0f172a' }}>
                        {formatFC(summary.buckets.physicalCash.fc)} &nbsp;|&nbsp;{' '}
                        {formatUSD(summary.buckets.physicalCash.usd)}
                      </Typography>
                    </Box>
                  </Box>
                </Grid>
                <Grid item xs={12} md={4}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <PosIcon sx={{ color: '#15803d', fontSize: 20 }} />
                    <Box>
                      <Typography variant="caption" sx={{ color: '#64748b', fontWeight: 700 }}>
                        POS OPENING FLOAT
                      </Typography>
                      <Typography variant="body2" sx={{ fontWeight: 700, color: '#166534' }}>
                        {formatFC(summary.buckets.posFloat.fc)} &nbsp;|&nbsp;{' '}
                        {formatUSD(summary.buckets.posFloat.usd)}
                      </Typography>
                    </Box>
                  </Box>
                </Grid>
                <Grid item xs={12} md={4}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <BankIcon sx={{ color: '#6d28d9', fontSize: 20 }} />
                    <Box>
                      <Typography variant="caption" sx={{ color: '#64748b', fontWeight: 700 }}>
                        BANK &amp; MOBILE MONEY
                      </Typography>
                      <Typography variant="body2" sx={{ fontWeight: 700, color: '#5b21b6' }}>
                        {formatFC(summary.buckets.bankMobile.fc)} &nbsp;|&nbsp;{' '}
                        {formatUSD(summary.buckets.bankMobile.usd)}
                      </Typography>
                    </Box>
                  </Box>
                </Grid>
              </Grid>
              <Divider sx={{ my: 1.5 }} />
              <Box
                sx={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: 2,
                }}
              >
                <Typography
                  variant="subtitle1"
                  sx={{ fontWeight: 800, color: '#1e3a8a' }}
                >
                  GRAND OPENING TOTALS (STRICTLY SEPARATE)
                </Typography>
                <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                  <Chip
                    label={`TOTAL FC: ${formatFC(summary.totalFC)}`}
                    sx={{
                      bgcolor: '#1e3a8a',
                      color: '#ffffff',
                      fontWeight: 800,
                      fontSize: '14px',
                      height: 34,
                      px: 1,
                    }}
                  />
                  <Chip
                    label={`TOTAL $: ${formatUSD(summary.totalUSD)}`}
                    sx={{
                      bgcolor: '#15803d',
                      color: '#ffffff',
                      fontWeight: 800,
                      fontSize: '14px',
                      height: 34,
                      px: 1,
                    }}
                  />
                </Box>
              </Box>
            </Box>

            {/* Footer Action Buttons */}
            <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 2 }}>
              <Button
                variant="outlined"
                startIcon={<Add />}
                onClick={() =>
                  addPresetRow({
                    label: '+ Row',
                    accountType: 'Physical Cash',
                    note: '',
                  })
                }
                sx={{ textTransform: 'none', fontWeight: 600 }}
              >
                Add Empty Row
              </Button>
              <Box sx={{ display: 'flex', gap: 1.5 }}>
                <Button
                  variant="outlined"
                  color="inherit"
                  onClick={onClose}
                  sx={{ textTransform: 'none' }}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="contained"
                  disabled={saving || (activeMode === 'create' && !!existingSameDayDoc)}
                  sx={{
                    bgcolor: '#1e3a8a',
                    '&:hover': { bgcolor: '#172554' },
                    textTransform: 'none',
                    fontWeight: 700,
                    px: 4,
                  }}
                >
                  {saving
                    ? 'Saving...'
                    : activeMode === 'edit'
                    ? "Save Changes"
                    : "Save Today's Cash"}
                </Button>
              </Box>
            </Box>
          </form>
        )}
      </Box>
    </Modal>
  );
}

export default DailyCashModal;
