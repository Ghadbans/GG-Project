/**
 * Canonical Mobile Navigation Hierarchy & In-App History Stack (Rule 201)
 *
 * Ensures that pressing the top-bar Back button or Android hardware Back button
 * ALWAYS steps up exactly one level (Record -> Sub-module -> Parent Module -> Dashboard)
 * instead of jumping straight to /AdminHome after reloads, sheet navigations, or deep links.
 */

const mobileHistoryStack = [];
const MAX_STACK = 40;

const PARENT_ROUTE_RULES = [
  // Technician Daily Report sub-pages -> Registry
  { pattern: /^\/techniciandailyreportform(\/|$)/i, parent: '/TechnicianDailyReportView' },
  // Inspection Report sub-pages -> Registry
  { pattern: /^\/inspectionreportform(\/|$)/i, parent: '/InspectionReportView' },
  { pattern: /^\/inspectionreportprintview(\/|$)/i, parent: '/InspectionReportView' },
  // Store & Items sub-pages -> Items / Store
  { pattern: /^\/storeitemdisplay(\/|$)/i, parent: '/ItemViewAdmin' },
  { pattern: /^\/itemform(\/|$)/i, parent: '/ItemViewAdmin' },
  { pattern: /^\/itemformupdate(\/|$)/i, parent: '/ItemViewAdmin' },
  { pattern: /^\/itemformclone(\/|$)/i, parent: '/ItemViewAdmin' },
  { pattern: /^\/iteminfo(\/|$)/i, parent: '/ItemViewAdmin' },
  { pattern: /^\/itemcommentform(\/|$)/i, parent: '/ItemViewAdmin' },
  { pattern: /^\/deliverynoteform(\/|$)/i, parent: '/DeliveryNoteViewAdmin' },
  { pattern: /^\/deliverynoteupdate(\/|$)/i, parent: '/DeliveryNoteViewAdmin' },
  { pattern: /^\/deliverynoteviewinformation(\/|$)/i, parent: '/DeliveryNoteViewAdmin' },
  { pattern: /^\/deliverynoteviewadmin(\/|$)/i, parent: '/ItemViewAdmin' },
  // Invoices & Quotations
  { pattern: /^\/invoiceform(\/|$)/i, parent: '/InvoiceViewAdmin' },
  { pattern: /^\/invoiceformupdate(\/|$)/i, parent: '/InvoiceViewAdmin' },
  { pattern: /^\/invoiceformclone(\/|$)/i, parent: '/InvoiceViewAdmin' },
  { pattern: /^\/invoiceviewadminall(\/|$)/i, parent: '/InvoiceViewAdmin' },
  { pattern: /^\/estimateinvoiceform(\/|$)/i, parent: '/EstimateViewAdmin' },
  { pattern: /^\/estimateinvoiceformupdate(\/|$)/i, parent: '/EstimateViewAdmin' },
  { pattern: /^\/estimateformclone(\/|$)/i, parent: '/EstimateViewAdmin' },
  { pattern: /^\/estimateviewconverttoinvoice(\/|$)/i, parent: '/EstimateViewAdmin' },
  { pattern: /^\/estimateviewadminall(\/|$)/i, parent: '/EstimateViewAdmin' },
  { pattern: /^\/estimateinformation(\/|$)/i, parent: '/EstimateViewAdmin' },
  // Customers & Suppliers
  { pattern: /^\/customerform(\/|$)/i, parent: '/CustomerViewAdmin' },
  { pattern: /^\/customerformupdate(\/|$)/i, parent: '/CustomerViewAdmin' },
  { pattern: /^\/customerinformationview(\/|$)/i, parent: '/CustomerViewAdmin' },
  { pattern: /^\/supplierform(\/|$)/i, parent: '/SupplierAdminView' },
  { pattern: /^\/supplierformupdate(\/|$)/i, parent: '/SupplierAdminView' },
  { pattern: /^\/supplierviewinformation(\/|$)/i, parent: '/SupplierAdminView' },
  // Maintenance & Parts Catalog
  { pattern: /^\/maintenanceformview(\/|$)/i, parent: '/MaintenanceViewAdmin' },
  { pattern: /^\/maintenanceformclone(\/|$)/i, parent: '/MaintenanceViewAdmin' },
  { pattern: /^\/maintenanceupdateview(\/|$)/i, parent: '/MaintenanceViewAdmin' },
  { pattern: /^\/maintenanceviewinformation(\/|$)/i, parent: '/MaintenanceViewAdmin' },
  { pattern: /^\/maintenanceorderupdate(\/|$)/i, parent: '/MaintenanceOrderAdmin' },
  { pattern: /^\/maintenanceorderviewinformation(\/|$)/i, parent: '/MaintenanceOrderAdmin' },
  { pattern: /^\/maintenanceorderadmin(\/|$)/i, parent: '/MaintenanceViewAdmin' },
  { pattern: /^\/technicianstoredisplay(\/|$)/i, parent: '/MaintenanceViewAdmin' },
  // Projects & Purchase Requests
  { pattern: /^\/projectform(\/|$)/i, parent: '/ProjectViewAdmin' },
  { pattern: /^\/projectupdateview(\/|$)/i, parent: '/ProjectViewAdmin' },
  { pattern: /^\/projectviewinformation(\/|$)/i, parent: '/ProjectViewAdmin' },
  { pattern: /^\/purchasesformview(\/|$)/i, parent: '/PurchasesViewAdmin' },
  { pattern: /^\/purchaseformupdate(\/|$)/i, parent: '/PurchasesViewAdmin' },
  { pattern: /^\/purchasesviewadminall(\/|$)/i, parent: '/PurchasesViewAdmin' },
  { pattern: /^\/converttoinvoice(\/|$)/i, parent: '/PurchasesViewAdmin' },
  // Payments, Expenses, Employees, Payroll, Fleet
  { pattern: /^\/paymentinformationform(\/|$)/i, parent: '/PaymentView' },
  { pattern: /^\/paymentinformationupdate(\/|$)/i, parent: '/PaymentView' },
  { pattern: /^\/paymentinformationview(\/|$)/i, parent: '/PaymentView' },
  { pattern: /^\/dailyexpenseform(\/|$)/i, parent: '/DailyExpenses' },
  { pattern: /^\/dailyexpenseupdate(\/|$)/i, parent: '/DailyExpenses' },
  { pattern: /^\/employeeformview(\/|$)/i, parent: '/EmployeeViewAdminAll' },
  { pattern: /^\/employeeupdateview(\/|$)/i, parent: '/EmployeeViewAdminAll' },
  { pattern: /^\/payrollformview(\/|$)/i, parent: '/PayRollViewAdmin' },
  { pattern: /^\/payrollupdateformview(\/|$)/i, parent: '/PayRollViewAdmin' },
  { pattern: /^\/payrollviewinformation(\/|$)/i, parent: '/PayRollViewAdmin' },
  { pattern: /^\/fleetformview(\/|$)/i, parent: '/FleetViewAdmin' },
  { pattern: /^\/fleetformupdate(\/|$)/i, parent: '/FleetViewAdmin' },
];

export function getParentRoute(pathname = '') {
  const clean = '/' + String(pathname || '').replace(/^[/#]+/, '').replace(/\/$/, '');
  const lower = clean.toLowerCase();
  if (lower === '/' || lower === '/adminhome') return '/AdminHome';

  for (const rule of PARENT_ROUTE_RULES) {
    if (rule.pattern.test(lower)) {
      return rule.parent;
    }
  }
  return '/AdminHome';
}

export function recordMobileRoute(pathname = '') {
  const clean = '/' + String(pathname || '').replace(/^[/#]+/, '');
  if (!clean || clean === '/' || /^\/login/i.test(clean)) return;
  const top = mobileHistoryStack[mobileHistoryStack.length - 1];
  if (top && top.toLowerCase() === clean.toLowerCase()) return;

  // If navigating back to Dashboard, reset stack to root
  if (clean.toLowerCase() === '/adminhome') {
    mobileHistoryStack.length = 0;
    mobileHistoryStack.push('/AdminHome');
    return;
  }

  // If route is already earlier in stack (e.g. user went back via browser history), trim to it
  const existingIdx = mobileHistoryStack.findIndex((p) => p.toLowerCase() === clean.toLowerCase());
  if (existingIdx !== -1 && existingIdx >= mobileHistoryStack.length - 2) {
    mobileHistoryStack.length = existingIdx + 1;
    return;
  }

  mobileHistoryStack.push(clean);
  if (mobileHistoryStack.length > MAX_STACK) {
    mobileHistoryStack.shift();
  }
}

/**
 * Resolves the exact one-level-up back destination for mobile navigation.
 * Prefers the previous route in our in-app stack (unless it is the same route or
 * skips a mandatory parent), otherwise falls back cleanly to getParentRoute(pathname).
 */
export function resolveMobileBackTarget(currentPathname = '') {
  const cleanCurrent = '/' + String(currentPathname || '').replace(/^[/#]+/, '').replace(/\/$/, '');
  const currentLower = cleanCurrent.toLowerCase();
  const canonicalParent = getParentRoute(cleanCurrent);

  // Pop current route from stack if it's on top
  if (
    mobileHistoryStack.length > 0 &&
    mobileHistoryStack[mobileHistoryStack.length - 1].toLowerCase() === currentLower
  ) {
    mobileHistoryStack.pop();
  }

  const prevInStack = mobileHistoryStack.length > 0
    ? mobileHistoryStack[mobileHistoryStack.length - 1]
    : null;

  // If this is a child sub-page (canonicalParent !== '/AdminHome') and the stack's previous
  // route is missing or is '/AdminHome' (e.g. after a reload or deep link), step up to canonicalParent
  if (canonicalParent.toLowerCase() !== '/adminhome') {
    if (!prevInStack || prevInStack.toLowerCase() === '/adminhome' || prevInStack.toLowerCase() === currentLower) {
      return canonicalParent;
    }
    return prevInStack;
  }

  if (prevInStack && prevInStack.toLowerCase() !== currentLower) {
    return prevInStack;
  }
  return canonicalParent;
}

export function clearMobileHistoryStack() {
  mobileHistoryStack.length = 0;
}
