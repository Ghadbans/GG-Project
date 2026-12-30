const employeeAttendanceSchema = require('../model/employeeAttendanceSchema');
const employeeSchema = require('../model/employeeSchema');
const { isActiveEmployee } = require('../utils/employeeStatusUtils');
const {
  getLubumbashiDayBounds,
  getLubumbashiTimeParts,
  isFactoryEmployee,
} = require('../utils/attendanceUtils');
const {
  sendZaynMessage,
  getCloudWhatsAppStatus,
  normalizePhoneNumber,
} = require('./cloudWhatsAppService');
const { DEFAULT_TENANT_ID, runWithTenant } = require('../utils/tenantContext');

const CHECKOUT_REMINDER_MESSAGE =
  "Reminder from Global Gate: You checked in today but haven't scanned Check-Out yet. Please scan the branch QR code before leaving, or your day may be marked absent / pending HR review.";

let schedulerTimer = null;
let sweepInFlight = false;

function parseReminderTime(raw = '16:50') {
  const match = String(raw || '16:50').trim().match(/^(\d{1,2}):(\d{2})$/);
  if (!match) return { hour: 16, minute: 50 };
  const hour = Math.min(23, Math.max(0, Number(match[1])));
  const minute = Math.min(59, Math.max(0, Number(match[2])));
  return { hour, minute };
}

/**
 * Checks whether the given Date falls inside [reminderTime, reminderTime + windowMinutes]
 * in Africa/Lubumbashi (UTC+2).
 */
function isWithinReminderWindow(now = new Date(), reminderTimeStr = '16:50', windowMinutes = 40) {
  const { hours, minutes } = getLubumbashiTimeParts(now);
  const { hour: targetH, minute: targetM } = parseReminderTime(reminderTimeStr);
  const nowTotal = hours * 60 + minutes;
  const targetTotal = targetH * 60 + targetM;
  return nowTotal >= targetTotal && nowTotal <= targetTotal + windowMinutes;
}

/**
 * Sweeps today's attendance rows (Africa/Lubumbashi) where observation is P or H,
 * timeOut is null, and checkOutReminderSentAt is null, sending a single WhatsApp
 * reminder via Zayn (Cloud WhatsApp) to each active non-FACTORY employee with a phone number.
 */
async function runCheckOutReminderSweep({
  now = new Date(),
  dryRun = false,
  sendFn = sendZaynMessage,
  isWhatsAppReadyFn = () => getCloudWhatsAppStatus().isReady,
} = {}) {
  return runWithTenant({ tenantId: DEFAULT_TENANT_ID, isSuperAdmin: false, bypassTenant: false }, async () => {
  const { dateKey, startUtc, endUtc } = getLubumbashiDayBounds(now);
  const summary = {
    dateKey,
    dryRun: Boolean(dryRun),
    checked: 0,
    sent: 0,
    skipped: 0,
    failed: 0,
    recipients: [],
  };

  if (!dryRun && !isWhatsAppReadyFn()) {
    return { ...summary, skippedReason: 'WHATSAPP_NOT_CONNECTED' };
  }

  const pendingRows = await employeeAttendanceSchema.find({
    $and: [
      {
        $or: [
          { attendanceDate: dateKey },
          { timeIn: { $gte: startUtc, $lt: endUtc } },
        ],
      },
      { observation: { $in: ['P', 'H'] } },
      { $or: [{ timeOut: null }, { timeOut: { $exists: false } }] },
      { $or: [{ checkOutReminderSentAt: null }, { checkOutReminderSentAt: { $exists: false } }] },
    ],
  }).lean();

  summary.checked = pendingRows.length;
  if (pendingRows.length === 0) return summary;

  const empIds = [...new Set(pendingRows.map((r) => String(r.id || '').trim()).filter(Boolean))];
  const employees = await employeeSchema.find({ _id: { $in: empIds } }).lean().catch(() => []);
  const empById = new Map(employees.map((e) => [String(e._id), e]));

  for (const row of pendingRows) {
    const emp = empById.get(String(row.id || '').trim());
    if (!emp || !isActiveEmployee(emp) || isFactoryEmployee(emp)) {
      summary.skipped += 1;
      continue;
    }
    const cleanPhone = normalizePhoneNumber(emp.employeePhone);
    if (!cleanPhone || cleanPhone.length < 9) {
      summary.skipped += 1;
      continue;
    }

    if (dryRun) {
      summary.recipients.push({
        attendanceId: String(row._id),
        employeeId: String(emp._id),
        employeeName: emp.employeeName,
        phone: cleanPhone,
      });
      summary.sent += 1;
      continue;
    }

    try {
      await sendFn({ toPhone: cleanPhone, text: CHECKOUT_REMINDER_MESSAGE });
      await employeeAttendanceSchema.updateOne(
        { _id: row._id },
        { $set: { checkOutReminderSentAt: now } }
      );
      summary.sent += 1;
      summary.recipients.push({
        attendanceId: String(row._id),
        employeeName: emp.employeeName,
        phone: cleanPhone,
      });
    } catch (err) {
      summary.failed += 1;
      console.warn(
        `[AttendanceReminder] Failed sending Zayn WhatsApp reminder to ${emp.employeeName} (${cleanPhone}):`,
        err?.message || err
      );
    }
  }

  return summary;
  });
}

/**
 * Starts the 60-second background scheduler (Africa/Lubumbashi UTC+2).
 * Default trigger time: 16:50 (10 minutes before 17:00 end of shift).
 * Configurable via ATTENDANCE_CHECKOUT_REMINDER_TIME (e.g. "16:50") and
 * ATTENDANCE_REMINDER_ENABLED ("false" to disable).
 */
function initAttendanceCheckOutReminderScheduler() {
  if (String(process.env.ATTENDANCE_REMINDER_ENABLED || 'true').toLowerCase() === 'false') {
    console.log('[AttendanceReminder] Disabled via ATTENDANCE_REMINDER_ENABLED=false.');
    return null;
  }
  if (schedulerTimer) return schedulerTimer;

  const reminderTimeStr = process.env.ATTENDANCE_CHECKOUT_REMINDER_TIME || '16:50';
  const tick = async () => {
    if (sweepInFlight) return;
    const now = new Date();
    if (!isWithinReminderWindow(now, reminderTimeStr, 40)) return;
    if (!getCloudWhatsAppStatus().isReady) return;
    sweepInFlight = true;
    try {
      const res = await runCheckOutReminderSweep({ now });
      if (res.sent > 0) {
        console.log(
          `[AttendanceReminder] Sent ${res.sent} Zayn WhatsApp check-out reminder(s) for ${res.dateKey}.`
        );
      }
    } catch (err) {
      console.warn('[AttendanceReminder] Sweep warning:', err?.message || err);
    } finally {
      sweepInFlight = false;
    }
  };

  schedulerTimer = setInterval(tick, 60 * 1000);
  if (typeof schedulerTimer.unref === 'function') {
    schedulerTimer.unref();
  }
  console.log(
    `[AttendanceReminder] Zayn Check-Out Reminder scheduler active (Africa/Lubumbashi ${reminderTimeStr}).`
  );
  return schedulerTimer;
}

module.exports = {
  CHECKOUT_REMINDER_MESSAGE,
  parseReminderTime,
  isWithinReminderWindow,
  runCheckOutReminderSweep,
  initAttendanceCheckOutReminderScheduler,
};
