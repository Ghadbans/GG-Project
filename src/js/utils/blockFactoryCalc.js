import dayjs from 'dayjs';
import customParseFormat from 'dayjs/plugin/customParseFormat';

dayjs.extend(customParseFormat);

export const DEFAULT_MIXER_RATE = 300;
export const DEFAULT_DAMAGE_RATE = 3000;
export const DEFAULT_POS_RATE = 2800;

export const DEFAULT_LABOR_RATES = {
  rate50_33: { perSack: 10000 },
  rate20: { t1_sacks: 6, t1_rate: 9000, t2_sacks: 7, t2_rate: 16500, t3_sacks: 8, t3_rate: 19000, t4_sacks: 12, t4_rate: 21500, t5_rate: 24500 },
  rate15: { t1_sacks: 5, t1_rate: 9000, t2_sacks: 6, t2_rate: 16500, t3_sacks: 7, t3_rate: 19000, t4_sacks: 11, t4_rate: 21500, t5_rate: 24500 },
  rate14: { t1_sacks: 6, t1_rate: 9000, t2_sacks: 7, t2_rate: 16500, t3_sacks: 8, t3_rate: 19000, t4_sacks: 9, t4_rate: 21500, t5_rate: 24500 },
  rate12: { t1_sacks: 6, t1_rate: 9000, t2_sacks: 7, t2_rate: 16500, t3_sacks: 8, t3_rate: 19000, t4_sacks: 9, t4_rate: 21500, t5_rate: 24500 },
  rate10: { t1_sacks: 6, t1_rate: 9000, t2_sacks: 7, t2_rate: 16500, t3_sacks: 8, t3_rate: 19000, t4_sacks: 9, t4_rate: 21500, t5_rate: 24500 },
  rate10_14_12: { t1_sacks: 6, t1_rate: 9000, t2_sacks: 7, t2_rate: 16500, t3_sacks: 8, t3_rate: 19000, t4_sacks: 9, t4_rate: 21500, t5_rate: 24500 },
};

export function pickActiveBlockConfig(arr) {
  if (!Array.isArray(arr) || arr.length === 0) return null;
  return arr.find((c) => c && c.blockType === 'GLOBAL') || arr[0];
}

export function findProductForRecord(products, record) {
  if (!Array.isArray(products) || products.length === 0 || !record) return null;
  if (record.productId) {
    const byId = products.find((p) => String(p._id) === String(record.productId));
    if (byId) return byId;
  }
  const targetName = String(record.blockType || record.name || '').trim().toUpperCase();
  if (!targetName) return null;
  return (
    products.find((p) => String(p.name || '').trim().toUpperCase() === targetName) ||
    products.find((p) => String(p.legacyBlockType || '').trim().toUpperCase() === targetName) ||
    null
  );
}

export function computeExpectedYield(product, sacksUsed) {
  const sacks = Number(sacksUsed) || 0;
  if (!product || sacks <= 0) return { min: 0, max: 0 };
  const minPerBatch = Math.max(0, Number(product.expectedYieldMin) || 0);
  const maxPerBatch = Math.max(minPerBatch, Number(product.expectedYieldMax) || minPerBatch);
  return {
    min: Math.round(minPerBatch * sacks),
    max: Math.round(maxPerBatch * sacks),
  };
}

export function parseFactoryDate(d) {
  if (!d) return dayjs(null);
  if (typeof d === 'string') {
    const formats = [
      'YYYY-MM-DD',
      'DD/MM/YYYY',
      'D/M/YYYY',
      'DD-MM-YYYY',
      'DD/MM/YY',
      'D/M/YY',
      'YYYY-MM-DDTHH:mm:ss.SSSZ',
    ];
    let parsed = dayjs(d, formats, true);
    if (!parsed.isValid()) parsed = dayjs(d);
    return parsed;
  }
  return dayjs(d);
}

export function normalizeWorkerName(n) {
  if (!n) return '';
  let s = n.toString().trim().toUpperCase();
  if (s.endsWith(' FC')) s = s.substring(0, s.length - 3).trim();
  return s.replace(/\s+/g, ' ');
}

export function uniqueFactoryById(arr) {
  if (!Array.isArray(arr)) return [];
  const seen = new Set();
  return arr.filter((it) => {
    if (!it) return false;
    const id =
      it._id ||
      it.id ||
      (it.payNumber ? `PAY_${it.payNumber}` : null) ||
      (it.expenseNumber ? `EXP_${it.expenseNumber}` : null) ||
      (it.idInfo ? `INF_${it.idInfo}` : null) ||
      (it.projectNumber ? `PRJ_${it.projectNumber}` : null) ||
      (it.invoiceNumber ? `INV_${it.invoiceNumber}` : null) ||
      (it.factureNumber ? `FAC_${it.factureNumber}` : null) ||
      (it.paymentNumber ? `PMT_${it.paymentNumber}` : null) ||
      (it.employeeId ? `EMP_${it.employeeId}` : null) ||
      `${it.date}_${it.machineNo}_${it.blockType}_${it.workerName || it.operatorName || ''}`;
    if (seen.has(id)) return false;
    seen.add(id);
    return true;
  });
}

export function isDateInRange(dateStr, fromD, toD) {
  const d = parseFactoryDate(dateStr);
  if (!d.isValid() || !fromD || !toD) return false;
  const start = dayjs(fromD).startOf('day');
  const end = dayjs(toD).endOf('day');
  if (!start.isValid() || !end.isValid() || start.isAfter(end)) return false;
  return (d.isSame(start, 'day') || d.isAfter(start)) && (d.isSame(end, 'day') || d.isBefore(end));
}

function evaluateTieredFullShare(tiers, sacksUsed) {
  if (!tiers) return 0;
  const sacks = Number(sacksUsed) || 0;
  if (sacks <= 0) return 0;
  if (sacks <= (Number(tiers.t1_sacks) || 0)) return (Number(tiers.t1_rate) || 0) * sacks;
  if (sacks <= (Number(tiers.t2_sacks) || 0)) return Number(tiers.t2_rate) || 0;
  if (sacks <= (Number(tiers.t3_sacks) || 0)) return Number(tiers.t3_rate) || 0;
  if (sacks <= (Number(tiers.t4_sacks) || 0)) return Number(tiers.t4_rate) || 0;
  return Number(tiers.t5_rate || tiers.t4_rate || 0);
}

export function calculateWorkerShare(
  typeStr,
  sacksUsed,
  standardSpots = 3,
  isHalfDay = false,
  laborRates = DEFAULT_LABOR_RATES,
  productDoc = null,
  totalUnits = 0
) {
  const spots = Math.max(1, Number(productDoc?.standardSpots || standardSpots || 3));
  const sacks = Number(sacksUsed) || 0;

  // Dynamic FactoryProduct pricing rules take priority when available
  if (productDoc) {
    let fullShare = 0;
    if (productDoc.laborPricingMode === 'per_sack') {
      fullShare = (sacks * (Number(productDoc.perSackRateFC) || 0)) / spots;
    } else if (productDoc.laborPricingMode === 'per_unit') {
      fullShare = ((Number(totalUnits) || 0) * (Number(productDoc.perUnitRateFC) || 0)) / spots;
    } else {
      fullShare = evaluateTieredFullShare(productDoc.laborTiers, sacks);
    }
    return isHalfDay ? fullShare / 2 : fullShare;
  }

  // Legacy blockType fallback
  const rates = laborRates || DEFAULT_LABOR_RATES;
  const t = String(typeStr || '');
  if (t.includes('50') || t.includes('33')) {
    const r50 = rates.rate50_33 || { perSack: 10000 };
    const fullShare = (sacks * (Number(r50.perSack) || 0)) / spots;
    return isHalfDay ? fullShare / 2 : fullShare;
  }
  let r = null;
  if (t.includes('20')) r = rates.rate20;
  else if (t.includes('15')) r = rates.rate15;
  else if (t.includes('14')) r = rates.rate14 || rates.rate10_14_12;
  else if (t.includes('12')) r = rates.rate12 || rates.rate10_14_12;
  else if (t.includes('10')) r = rates.rate10 || rates.rate10_14_12;
  else r = rates.rate10_14_12 || rates.rate10;

  const fullShare = evaluateTieredFullShare(r, sacks);
  return isHalfDay ? fullShare / 2 : fullShare;
}

export function computeRunUnitShare(run, weightedCrewCount, laborRates = DEFAULT_LABOR_RATES, products = []) {
  const productDoc = findProductForRecord(products, run);
  const standardSpots = Number(productDoc?.standardSpots) || 3;
  if (run.laborPot !== undefined && run.laborPot !== null && Number(run.laborPot) > 0) {
    const calculatedUnit = calculateWorkerShare(
      run.blockType,
      run.sacksUsed,
      standardSpots,
      false,
      laborRates,
      productDoc,
      run.totalBlocks
    );
    const oldSchemaDiff = Math.abs(Number(run.laborPot) - (weightedCrewCount + 1) * calculatedUnit);
    const newSchemaDiff = Math.abs(Number(run.laborPot) - weightedCrewCount * calculatedUnit);
    if (newSchemaDiff <= oldSchemaDiff) {
      return Number(run.laborPot) / Math.max(weightedCrewCount, 0.5);
    }
    return Number(run.laborPot) / (weightedCrewCount + 1);
  }
  return calculateWorkerShare(
    run.blockType,
    run.sacksUsed,
    standardSpots,
    false,
    laborRates,
    productDoc,
    run.totalBlocks
  );
}

export function resolveMixerRate(mixerRecord, _dateStr, config) {
  if (mixerRecord?.mixerRatePerSack !== undefined && mixerRecord?.mixerRatePerSack !== null && Number(mixerRecord.mixerRatePerSack) > 0) {
    return Number(mixerRecord.mixerRatePerSack);
  }
  if (config?.mixerRatePerSack !== undefined && config?.mixerRatePerSack !== null && Number(config.mixerRatePerSack) > 0) {
    return Number(config.mixerRatePerSack);
  }
  return DEFAULT_MIXER_RATE;
}

export function resolveDamagePenaltyRate(damageRecord, config, productDoc = null) {
  if (damageRecord?.damageRate !== undefined && damageRecord?.damageRate !== null && Number(damageRecord.damageRate) > 0) {
    return Number(damageRecord.damageRate);
  }
  if (productDoc?.damagePenaltyFC !== undefined && productDoc?.damagePenaltyFC !== null && Number(productDoc.damagePenaltyFC) > 0) {
    return Number(productDoc.damagePenaltyFC);
  }
  if (config?.damageRate !== undefined && config?.damageRate !== null && Number(config.damageRate) > 0) {
    return Number(config.damageRate);
  }
  return DEFAULT_DAMAGE_RATE;
}

export function classifyEmployeeExpenseCategory(catStr) {
  const cat = String(catStr || '').toUpperCase();
  if (!cat) return null;
  if (cat.includes('FOOD') || cat.includes('NOURRITURE')) return 'food';
  if (cat.includes('ADVANCED') || cat.includes('ACCOMPTE') || cat.includes('AVANCE')) return 'advances';
  if (cat.includes('TRANSPORT')) return 'transport';
  if (cat.includes('LOAN') || cat.includes('PRET')) return 'loan';
  if (cat.includes('ITEM LOST') || cat.includes('LOST') || cat.includes('PERDU') || cat.includes('DEDUCTION')) return 'lost';
  if (cat.includes('BONUS') || cat.includes('PRIME') || cat.includes('RECOMPENSE')) return 'bonus';
  return null;
}

export function computeActualPayrollPaidFC(pr) {
  if (!pr) return 0;
  const status = String(pr.status || '').trim();
  if (status === 'UnPaid') return 0;
  const rate = Number(pr.rate) > 0 ? Number(pr.rate) : DEFAULT_POS_RATE;
  const payFC = Number(pr.amountPayFC) || 0;
  const payUSD = Number(pr.amountPayUSD) || 0;
  if (payFC > 0 || payUSD > 0) {
    return payFC + payUSD * rate;
  }
  // Legacy Paid records created before amountPayFC/amountPayUSD existed
  if (status === 'Paid') {
    return Number(pr.totalNet || pr.totalPaid || 0);
  }
  return 0;
}

export function computeWorkerFactorySummary({ targetName, fromD, toD, allRuns = [], allDamages = [], allMixer = [], config = null, products = [] }) {
  const normTarget = normalizeWorkerName(targetName);
  if (!normTarget) return { earned: 0, damageDeduction: 0, runs: [], damages: [] };

  const rates = config?.laborRates || DEFAULT_LABOR_RATES;
  const uniqRunsAll = uniqueFactoryById(allRuns);
  const hasRange = Boolean(fromD && toD);
  const runsInRange = hasRange ? uniqRunsAll.filter((r) => isDateInRange(r.date, fromD, toD)) : uniqRunsAll;
  const damagesInRange = uniqueFactoryById(allDamages).filter((d) =>
    hasRange ? isDateInRange(d.productionDate || d.date, fromD, toD) : true
  );
  const mixersInRange = (Array.isArray(allMixer) ? allMixer : []).filter((m) =>
    hasRange ? isDateInRange(m.date, fromD, toD) : true
  );

  // Pre-index runs by ID and by YYYY-MM-DD for O(1) lookups
  const runsById = new Map();
  const sacksByDate = new Map();
  uniqRunsAll.forEach((r) => {
    if (r._id) runsById.set(String(r._id), r);
    const dk = parseFactoryDate(r.date).format('YYYY-MM-DD');
    if (dk && dk !== 'Invalid Date') {
      sacksByDate.set(dk, (sacksByDate.get(dk) || 0) + (parseInt(r.sacksUsed, 10) || 0));
    }
  });

  let earned = 0;
  const workerRuns = [];

  runsInRange.forEach((run) => {
    const workersList = [
      { name: run.operatorName, half: Boolean(run.halfDayOperator) },
      { name: run.helper1, half: Boolean(run.halfDayHelper1) },
      { name: run.helper2, half: Boolean(run.halfDayHelper2) },
      { name: run.helper3, half: Boolean(run.halfDayHelper3) },
    ].filter((w) => w.name);

    const weightedCrewCount = workersList.reduce((sum, w) => sum + (w.half ? 0.5 : 1), 0);
    const unitShare = computeRunUnitShare(run, weightedCrewCount, rates, products);

    const myMatch = workersList.find((w) => normalizeWorkerName(w.name) === normTarget);
    if (myMatch) {
      const share = myMatch.half ? unitShare / 2 : unitShare;
      earned += share;
      workerRuns.push({ ...run, share, isHalfDay: myMatch.half, isMixer: false });
    }
  });

  // Mixer shares
  const mixerDays = [...new Set(mixersInRange.map((m) => m.date))];
  mixerDays.forEach((dateStr) => {
    const dateFormatted = parseFactoryDate(dateStr).format('YYYY-MM-DD');
    const totalSacksOnDate = sacksByDate.get(dateFormatted) || 0;
    const mixersOnDate = mixersInRange.filter((m) => m.date === dateStr);

    mixersOnDate.forEach((w) => {
      if (w.workerName && normalizeWorkerName(w.workerName) === normTarget) {
        const mixerRate = resolveMixerRate(w, dateStr, config);
        const basePayout = totalSacksOnDate * mixerRate;
        const share = w.halfDay ? basePayout * 0.5 : basePayout;
        earned += share;
        workerRuns.push({
          date: dateStr,
          blockType: 'MIXER SHARE',
          machineNo: `Mixer Team (${totalSacksOnDate} sks)`,
          sacksUsed: totalSacksOnDate,
          share,
          isMixer: true,
          isHalfDay: Boolean(w.halfDay),
        });
      }
    });
  });

  // Damage deductions — prioritize exact productionId match, fallback to (machineNo, blockType, date)
  let damageDeduction = 0;
  const workerDamages = [];
  damagesInRange.forEach((d) => {
    let matchRun = d.productionId ? runsById.get(String(d.productionId)) : null;
    if (!matchRun) {
      matchRun = uniqRunsAll.find(
        (r) =>
          String(r.machineNo || '').trim() === String(d.machineNo || '').trim() &&
          String(r.blockType || '').trim().toUpperCase() === String(d.blockType || '').trim().toUpperCase() &&
          parseFactoryDate(r.date).isSame(parseFactoryDate(d.productionDate || d.date), 'day')
      );
    }
    if (matchRun) {
      const workers = [matchRun.operatorName, matchRun.helper1, matchRun.helper2, matchRun.helper3].filter(Boolean);
      if (workers.length > 0 && workers.map((n) => normalizeWorkerName(n)).includes(normTarget)) {
        const productDoc = findProductForRecord(products, d);
        const penaltyRate = resolveDamagePenaltyRate(d, config, productDoc);
        const share = ((Number(d.damagedBlocks) || 0) * penaltyRate) / workers.length;
        damageDeduction += share;
        workerDamages.push({ ...d, share });
      }
    }
  });

  return { earned, damageDeduction, runs: workerRuns, damages: workerDamages };
}
