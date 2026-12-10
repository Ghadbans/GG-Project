import dayjs from 'dayjs';
import customParseFormat from 'dayjs/plugin/customParseFormat';

dayjs.extend(customParseFormat);

export const DEFAULT_LABOR_RATES = {
  rate50_33: { perSack: 10000 },
  rate20: { t1_sacks: 6, t1_rate: 2500, t2_sacks: 7, t2_rate: 17000, t3_sacks: 8, t3_rate: 20500, t4_sacks: 13, t4_rate: 23000, t5_rate: 24500 },
  rate15: { t1_sacks: 5, t1_rate: 2500, t2_sacks: 6, t2_rate: 17000, t3_sacks: 7, t3_rate: 20500, t4_sacks: 11, t4_rate: 23000, t5_rate: 24500 },
  rate14: { t1_sacks: 6, t1_rate: 1500, t2_sacks: 7, t2_rate: 18000, t3_sacks: 8, t3_rate: 20500, t4_sacks: 9, t4_rate: 23000, t5_rate: 24500 },
  rate12: { t1_sacks: 6, t1_rate: 1500, t2_sacks: 7, t2_rate: 18000, t3_sacks: 8, t3_rate: 20500, t4_sacks: 9, t4_rate: 23000, t5_rate: 24500 },
  rate10: { t1_sacks: 6, t1_rate: 2500, t2_sacks: 7, t2_rate: 18000, t3_sacks: 8, t3_rate: 20500, t4_sacks: 9, t4_rate: 23000, t5_rate: 24500 },
  rate10_14_12: { t1_sacks: 6, t1_rate: 9000, t2_sacks: 7, t2_rate: 17000, t3_sacks: 8, t3_rate: 19500, t4_sacks: 9, t4_rate: 22000, t5_rate: 24500 },
};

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

export function calculateWorkerShare(typeStr, sacksUsed, standardSpots = 3, isHalfDay = false, laborRates = DEFAULT_LABOR_RATES) {
  const rates = laborRates || DEFAULT_LABOR_RATES;
  const t = String(typeStr || '');
  if (t.includes('50') || t.includes('33')) {
    const r50 = rates.rate50_33 || { perSack: 10000 };
    const sacks = Number(sacksUsed) || 0;
    return isHalfDay ? (sacks * r50.perSack) / 2 : (sacks * r50.perSack) / (standardSpots || 3);
  }
  let r = null;
  if (t.includes('20')) r = rates.rate20;
  else if (t.includes('15')) r = rates.rate15;
  else if (t.includes('14')) r = rates.rate14 || rates.rate10_14_12;
  else if (t.includes('12')) r = rates.rate12 || rates.rate10_14_12;
  else if (t.includes('10')) r = rates.rate10 || rates.rate10_14_12;
  else r = rates.rate10_14_12 || rates.rate10;

  if (!r) return 0;
  const sacks = parseInt(sacksUsed, 10) || 0;
  if (isHalfDay) {
    const effectiveSacks = Math.min(sacks, r.t2_sacks || 0);
    if (effectiveSacks <= (r.t1_sacks || 0)) return ((r.t1_rate || 0) * sacks) / 2;
    return (r.t2_rate || 0) / 2;
  }
  if (sacks <= (r.t1_sacks || 0)) return (r.t1_rate || 0) * sacks;
  if (sacks <= (r.t2_sacks || 0)) return r.t2_rate || 0;
  if (sacks === (r.t3_sacks || 0)) return r.t3_rate || 0;
  if (sacks <= (r.t4_sacks || 0)) return r.t4_rate || 0;
  return r.t5_rate || 0;
}

export function computeRunUnitShare(run, weightedCrewCount, laborRates = DEFAULT_LABOR_RATES) {
  const standardSpots = 3;
  if (run.laborPot !== undefined && run.laborPot !== null && Number(run.laborPot) > 0) {
    const calculatedUnit = calculateWorkerShare(run.blockType, run.sacksUsed, standardSpots, false, laborRates);
    const oldSchemaDiff = Math.abs(Number(run.laborPot) - (weightedCrewCount + 1) * calculatedUnit);
    const newSchemaDiff = Math.abs(Number(run.laborPot) - weightedCrewCount * calculatedUnit);
    if (newSchemaDiff <= oldSchemaDiff) {
      return Number(run.laborPot) / Math.max(weightedCrewCount, 0.5);
    }
    return Number(run.laborPot) / (weightedCrewCount + 1);
  }
  return calculateWorkerShare(run.blockType, run.sacksUsed, standardSpots, false, laborRates);
}

export function resolveMixerRate(mixerRecord, dateStr, config) {
  if (mixerRecord?.mixerRatePerSack !== undefined && mixerRecord?.mixerRatePerSack !== null && Number(mixerRecord.mixerRatePerSack) > 0) {
    return Number(mixerRecord.mixerRatePerSack);
  }
  const rDate = parseFactoryDate(dateStr);
  if (rDate.isValid() && rDate.isBefore(dayjs('2026-09-01'))) {
    return 300;
  }
  if (config?.mixerRatePerSack !== undefined && config?.mixerRatePerSack !== null && Number(config.mixerRatePerSack) > 0) {
    return Number(config.mixerRatePerSack);
  }
  return 600;
}

export function resolveDamagePenaltyRate(damageRecord, config) {
  if (damageRecord?.damageRate !== undefined && damageRecord?.damageRate !== null) {
    return Number(damageRecord.damageRate);
  }
  if (config?.damageRate !== undefined && config?.damageRate !== null) {
    return Number(config.damageRate);
  }
  return 3000;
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
  const rate = Number(pr.rate) > 0 ? Number(pr.rate) : 2150;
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

export function computeWorkerFactorySummary({ targetName, fromD, toD, allRuns = [], allDamages = [], allMixer = [], config = null }) {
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
    const unitShare = computeRunUnitShare(run, weightedCrewCount, rates);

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
    const runsOnDate = uniqRunsAll.filter((r) => parseFactoryDate(r.date).format('YYYY-MM-DD') === dateFormatted);
    const totalSacksOnDate = runsOnDate.reduce((sum, r) => sum + (parseInt(r.sacksUsed, 10) || 0), 0);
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

  // Damage deductions
  let damageDeduction = 0;
  const workerDamages = [];
  damagesInRange.forEach((d) => {
    const matchRun = uniqRunsAll.find(
      (r) =>
        String(r.machineNo || '').trim() === String(d.machineNo || '').trim() &&
        String(r.blockType || '').trim().toUpperCase() === String(d.blockType || '').trim().toUpperCase() &&
        parseFactoryDate(r.date).isSame(parseFactoryDate(d.productionDate || d.date), 'day')
    );
    if (matchRun) {
      const workers = [matchRun.operatorName, matchRun.helper1, matchRun.helper2, matchRun.helper3].filter(Boolean);
      if (workers.map((n) => normalizeWorkerName(n)).includes(normTarget)) {
        const penaltyRate = resolveDamagePenaltyRate(d, config);
        const share = ((Number(d.damagedBlocks) || 0) * penaltyRate) / workers.length;
        damageDeduction += share;
        workerDamages.push({ ...d, share });
      }
    }
  });

  return { earned, damageDeduction, runs: workerRuns, damages: workerDamages };
}
