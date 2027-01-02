const express = require('express');
const router = express.Router();
const path = require('path');
const fs = require('fs');

const APP_VERSION = '3.7.167';
const MIN_SUPPORTED_VERSION = '3.7.0';
const RELEASE_NOTES = [
  'Feature (v3.7.167 / Rule 268 — Before -> After Beat-Drop Showcase 9:16 Reels & Custom Audio Track Uploader): Added optional Background Music uploader (.mp3, .wav, .m4a inlined safely as data:audio/...;base64 with zero localhost:3000 fetches) and muted original video clip audio (volume={0}); added Reel Style toggle (Standard Promo vs. Beat-Drop Showcase) with configurable Beat-Drop Offset (default 4.0s), up to 8 photos/video clips with Before/After/None labels and per-clip Start/End second trim controls; and built computeBeatDropTimeline() in MarketingFlyerComposition.js & main.js featuring an intro hook slow zoom-in (1.0 -> 1.15), fast ~1.0s full-bleed showcase cuts with zero text clutter, and a clean 2s opaque GlobalGateBrandStamp end-card.',
  'Fix (v3.7.166 / Rule 267 — Nairobi Studio Prompt & Layout Fixes: Headline Spellcheck, Greeting Mood, Single Logo & Clean Brand Stamp): Upgraded sanitizeUserBrief() and generateAICopywriting() in server/routes/marketingRoutes.js to strip conversational instruction prefixes ("CREATE FOR ME A FLYER...") and spellcheck typos ("CRISTMAS" -> "Christmas"); added detectCampaignCategory() so holiday/greeting briefs suppress SPECIAL OFFER, sales highlights, and heavy-equipment clichés; removed internal "Nairobi Studio" agent name and footer text from buildNairobiStudioPrompt() while enforcing strict NO-LOGO and blank bottom-14% margin instructions; and made GlobalGateBrandStamp in MarketingFlyerComposition.js opaque (#040714) so only the single official Global Gate logo and footer appear cleanly without overlap.',
  'Feature (v3.7.165 / Rule 266 — Reference-Driven Nairobi Studio Creative Engine, Multi-Asset & Video Reels, Nano Banana Models & Automatic Global Gate Brand Stamp): Upgraded MarketingViewAdmin.js with Multi-Image & Video Uploader (up to 6 real product/site photos .png/.jpg/.webp + up to 4 short video clips .mp4/.mov/.webm), Reference Link URL input, and Creative Direction box; upgraded server/routes/marketingRoutes.js with SSRF-safe extractReferenceStyleFromUrl() style extraction, multi-photo native generateContent image generation using current Nano Banana / Gemini models (gemini-nano-banana-3, gemini-nano-banana-2.1, gemini-3.1-flash-lite-image, removing shut-down Imagen models), and real-photo grounding; added deterministic GlobalGateBrandStamp (official logo, Kolwezi DRC, +243 827 722 222, www.globalgate.sarl) and 9:16 Video/Reel Remotion + FFmpeg sequencing in MarketingFlyerComposition.js and main.js (zero localhost:3000 URLs) while preserving the strict Preview -> CEO Approval -> Publish gate.',
  'Fix & Feature (v3.7.164 / Rule 265 — Marketing MP4 Export ECONNREFUSED Fix & Nairobi Studio AI Design Mode): Removed the bundled studio-bgm.wav / http://localhost:3000 audio fetch from MarketingFlyerComposition.js, guarded <Audio> with isSafeRemotionAudioSrc, and inlined studio-bgm.wav as a data:audio/wav;base64 URI (skipping audio cleanly if missing) in main.js export-marketing-mp4 so MP4/Reel rendering never fails with ECONNREFUSED ::1:3000; added "Generate with Nairobi Studio (AI Design)" mode in MarketingViewAdmin.js and server/routes/marketingRoutes.js reusing existing GEMINI_API_KEY (Gemini Native Image + Imagen 3 + tailored offer vector fallback) to produce bespoke visual flyers matching the actual brief (bypassing the static 4-box template) plus tailored per-platform captions for Facebook Page (GG SARL), Instagram (@globalgate.sarl), and WhatsApp while strictly preserving the two-stage Preview -> CEO Approval -> Publish gate.',
  'Fix (v3.7.163 / Rule 264 — Dynamic Opening-Balance Cutoff for Reconciliation Exceptions): Updated GET /endpoint/reconciliation/exceptions and computeReconciliationExceptionsPure() in server/routes/agentPhase2Routes.js to resolve the earliest openingBalanceDate dynamically across active bankAccountSchema records (falling back to 2026-12-11 only if unset, never hardcoded to an account name), skip legacy pre-cutoff UNLINKED_IP_PAYMENT rows dated on or before that cutoff (returning read-only openingBalanceCutoffDate and ignoredLegacyCount), keep flagging all post-cutoff unlinked bank/mobile IP payments, surface the skipped legacy count cleanly in ReconciliationExceptionsPanel.js, and leave bankBalanceUtils.js calculations completely untouched.',
  'Fix (v3.7.162 / Rule 263 — Embedded Zayn HQ Electron <webview> Persistent Session & Cross-Site Cookie / Voice Call Fix): Replaced the sandboxed <iframe> inside Electron in ZaynHQView.js with a native Electron <webview partition="persist:zayn-hq"> (backed by webviewTag: true and origin-scoped media/microphone/audioCapture permission handlers on session.fromPartition("persist:zayn-hq") in main.js) plus one-click system browser launch via preload.js openExternal -> shell.openExternal (zero window.open), so zayn_session cookies, /office/ws live desk avatars, PIN unlock, and microphone calls work natively inside Desktop ERP; kept the <iframe> fallback for Web Portal (portal.globalgate.sarl) paired with SameSite=None; Secure; HttpOnly zayn_session cookies on Zayn Agent callServer.js while leaving standalone Railway /office and /call PWAs untouched.',
  'Feature (v3.7.161 / Rule 262 — Phase 2 UI Indicators for Maintenance, Purchase Orders & Finance): Added Pending Verification amber/blue status chip (with AI agent tooltip + field photo count) and quick filter card in MaintenanceViewAdmin.js, MaintenanceViewInformation.js, and maintenanceRoutes.js; added Draft AI PO and >10% Price Jump warning badges in PurchaseOrderViewAdmin.js and PurchaseOrderInfoView.js (preserving existing permission gates); and added a collapsible, read-only ReconciliationExceptionsPanel.js right below Bank & Mobile Money Accounts Manager powered dynamically by GET /endpoint/reconciliation/exceptions with Refresh and click-through links to Account Statements and ERP modules.',
  'Feature (v3.7.160 / Rule 261 — Embedded Zayn HQ 3D Virtual Office & Unified AI + Employee Audit/Notification Attribution): Added ZaynHQView.js (/ZaynHQ) embedding https://zayn-agent-production.up.railway.app/office inside a full-height sandboxed iframe (allow="microphone; autoplay") with an Open in Browser fallback link (zero window.open) and gated strictly to CEO / authorized Admin roles in SidebarDash.js and permissionUtils.js without modifying standalone Railway /office or /call PWA routes; and upgraded historyUtils.js, notificationSchema.js, and agentPhase2Routes.js so every Phase 1 & Phase 2 AI agent action writes a unified Notifications / History / Audit Log record labeled by desk (BEIRUT (AI Agent), SHANGHAI (AI Agent), ZURICH (AI Agent), GENEVA (AI Agent), NAIROBI (AI Agent)) with actorAgentId alongside userName while preserving existing employee and ZAYN (AI Agent) records.',
  'Feature (v3.7.159 / Rule 260 — 2027 Phase 2 Multi-Agent ERP Endpoints for Beirut, Shanghai, Zurich & Geneva): Added server/routes/agentPhase2Routes.js, supplierQuoteSchema.js, and invoiceCollectionLogSchema.js delivering all 11 least-privilege Phase 2 endpoints: Beirut (POST /maintenance/:id/field-evidence, PATCH /maintenance/:id/request-closure transitioning strictly to Pending Verification, GET /maintenance/sla-breaches), Shanghai (POST /supplier-quotes, POST /purchaseOrder/from-quote Draft-only with automatic >10% unit-price jump flagging, GET /items/reorder-candidates), and Zurich/Geneva (GET /ar-aging/actionable with credit deduction & cooldown/VIP/opt-out guards, POST /invoice/:id/collection-log, GET /estimation/stale, GET /reconciliation/exceptions enforcing posViewAllTerminals: true, and strictly read-only POST /bank-accounts/:id/reconcile-import).',
  'Feature (v3.7.158 / Rule 259 — 2027 Phase 1 Multi-Agent Service Accounts, Idempotency-Key Guardrails & Signed Outbound ERP Webhook Event Bus): Added non-human per-desk agent service account authentication (server/Middleware/agentServiceAuth.js, agentServiceAccountSchema.js, agentIdempotencySchema.js) with SHA-256 timingSafeEqual verification, strict global-gate-sarl primary-tenant lock, least-privilege scopes (mandatory posViewAllTerminals: true on zurich-finance, Draft-only agentDraftPO on shanghai-supply, agentManageMarketing on nairobi-marketing blocking external auto-publish without CEO approval), mandatory 24h TTL Idempotency-Key replay protection, and immutable actorAgentId audit attribution while leaving human JWT auth untouched; and added non-blocking HMAC-SHA256 signed outbound ERP webhook dispatcher (server/utils/webhookDispatcher.js, webhookDeliveryLogSchema.js) emitting invoice.created, payment.received, maintenance.assigned, maintenance.closed, expense.created (with isEmpPayrollAdvance), purchase.approved, and project.created with 3-attempt exponential retry and 5s timeout.',
  'Feature (v3.7.157 / Rule 258 — Per-Account Bank & Mobile Money Statement / Running-Balance Ledger): Added canonical computeBankAccountStatementPure() & computeBankAccountStatement() in server/utils/bankBalanceUtils.js and GET /endpoint/bank-accounts/:id/statement in server/routes/bankAccountRoutes.js combining Opening Balance anchor (with openingBalanceDate cutoff), Deposits & Cash Box Transfers (DEP-xxxx), Customer Payments & Refunds (PAY-xxxx), Daily Expenses (D-xxxx, skipping mirror isAutoBankFee with sourceRef), Supplier / Item Purchase Payments (IP-xxxx), and Paid Payroll (PR-xxxx) with strict $0.00 / FC 0.00 parity against LIVE AVAILABLE BALANCE; built BankAccountStatementDrawer.js with Date Range (with Brought Forward), ALL/IN/OUT toggle, queryFilterUtils.js Date-aware SEARCH, null-safe printAttachmentViaIframe() PDF printing (zero window.open), and ExcelJS export; and wired the View Statement / Ledger action button + clickable Account Name and Live Available Balance triggers on every row in BankAccountsManager.js.',
  'Hotfix (v3.7.156 / Rule 257 — Fix HTTP 500 Mongoose Date CastError on SEARCH 2027 & DATE FILTERS + isAnyOf Support): Fixed server/utils/queryFilterUtils.js where emitting { $type: "string", $regex, $options: "i" } directly on Mongoose Date SchemaType paths threw "Error: Can\'t use $options with Date." (HTTP 500) during Query.prototype.cast() across Daily Expenses and all date-searchable routes; moved the legacy string-date fallback safely inside $expr with strict { $eq: [{ $type: "$field" }, "date"|"string"] } guards + onNull: "" on $dateToString; avoided empty-string "" casts on Date/Number isEmpty filters; and added full isAnyOf array/comma-separated value support across queryFilterUtils.js, dataGridFilterUtils.js, and payrollRoutes.js.',
  'Fix & Audit (v3.7.155 / Rule 256 — Dashboard Cash Out / Net Cash Flow Drill-Down Parity, Unified Server-Side DataGrid FILTERS & Date SEARCH Across All 15 Modules, and Preventive Codebase Sweep): Added records.dailyExpensesCash in server/routes/dashboardRoutes.js so Employee Salary Advances / Deductions counted in True Cash Out (e.g., Year 2027 Jan $694.06 + Feb $145.44 = $839.50) always appear 1-to-1 in the True Cash Out and Cash Flow Statement Ledger drill-downs (eliminating 0 underlying record(s)); created shared server/utils/queryFilterUtils.js + src/js/utils/dataGridFilterUtils.js and wired all 15 server-paginated DataGrid modules + backend -Information routes so FILTERS (CONTAINS, EQUALS, STARTS WITH, etc., including normalized DD/MM/YYYY, YYYY-MM-DD, and YYYY Date filters) and SEARCH bar date queries work across the full dataset; and completed a preventive codebase sweep replacing remaining window.open() print calls in AttachmentPreviewDialog.js & DocumentAttachmentsModal.js with the shared null-safe iframe printer and eliminating all remaining rate || 1 fallbacks in AdminHome.js, ItemPurchaseViewAdmin.js, SellShopInvoiceView.js & MobileDashboard.js.',
  'Fix & Feature (v3.7.154 / Rule 255 — Fleet Maintenance Slip Fixes, Electron Null-Safe Print, O.4 Typo Normalization & Strict Auto-Link Maintenance Orders): Fixed FleetFormUpdate Maintenance Slip modal via normalizeMaintenanceSlipData() in src/js/utils/fleetUtils.js (resolving Discount -$5,000.00 -> -$50.00 by computing grossLabor * laborDiscount / 100 instead of raw totalDiscount, mapping canonical itemQty/unit/itemRate/itemDiscount/itemAmount + displaying itemDescription for EMPTY custom rows while filtering blank placeholders, and normalizing accidental "O.4" typos to 0.4 in both UI display and Maintenance create/update); replaced window.open() in Print Slip with a null-safe hidden iframe printer so Electron Desktop never crashes; and added strict Plate # / valid Chassis # (>=6 chars with digit, rejecting color words like "WHITE") Auto-Link Maintenance Orders (server/utils/fleetAutoLinkUtils.js) with automatic create/update linking, explicit manual unlink protection (fleetUnlinkedIds), one-click Auto-Link button in Vehicle Details, and Fleet-level Auto-Link Maintenance sync.',
  'Fix (v3.7.153 / Rule 254 — Canonical Single-Source Project Costing Engine & 1-to-1 Parity Across PUR- Table, Consolidated Summary, Overview & Report Center): Created shared src/js/utils/projectCostingUtils.js with strict unit-cost resolution (billed Item Purchase USD/FC->USD -> PUR- row UNIT PRICE / implied Total-Need -> catalog itemCostPrice) and Est. visual badges/tooltips; eliminated the divergent totalGeneralOutCost vs computePurchaseCardSubtotals formulas that caused the +$931.20 mismatch on P-000141 (PUR-00139) and $0.00 cost on legacy IP-03921 (Row 141); guarded IPU sync against overwriting positive unit prices with $0.00; and wired ProjectViewInformation (table, Consolidated Summary, Overview, Print, Excel), PurchasesViewAdminAll, and ReportsViewAdmin/ProjectReportInfo to guarantee $0.00 variance across all projects.',
  'Audit & Fix (v3.7.152 / Rule 253 — Professional Report Center Full Canonical Reconciliation with Dashboard): Created shared src/js/utils/canonicalFinanceUtils.js mirroring server/routes/dashboardRoutes.js 1-to-1 and reconciled all 12 Operational Reports (Revenue Centrals / Statement of Accounts summary + Excel export, Daily Expenses OpEx excluding payroll advances & input VAT, Sales by Customer with Walk-in POS + refund/VAT deductions + selectedYear sync, A/R Aging > $0.005 precision, Supplier Payables never dropping unmatched supplier bills & respecting Paid status, Inventory Movement including ItemReturn + net POS stock out, Project Info canonical projectId & direct invoice linking + default All view, POS Analysis refund-adjusted net revenue/cash & safe rate, and Payroll Summary using canonical gross earned payroll FC->USD conversion).',
  'Fix (v3.7.151 / Rule 252 — ConvertToInvoice 100% Discount Initialization & Multi-Page Asset Control Schedule / Cover Letter in Download PDF & WhatsApp): Fixed MaintenanceConvertToInvoice.js where 100% discounted labor rows (0 || fallback) rendered full rate until re-typed by introducing deterministic recalcDiscountedRow() on mount; and upgraded invoiceWhatsAppRoutes.js, InvoiceViewAdminAll.js, and server/services/invoicePdfGenerator.js (drawAssetControlSchedulePages) so both Download PDF and Send by WhatsApp hydrate and append the full multi-page Asset Control Schedule and Optional Cover Letter cleanly.',
  'Feature (v3.7.150 / Rule 251 — Carry Over, Display & Print Maintenance Asset Control Schedule on Invoices): Added includeAssetControl & assetControlReport to invoiceSchema.js, POST /create-invoice (with automatic server-side fallback from the linked Maintenance Order), and MaintenanceConvertToInvoice.js; created reusable AssetControlReportPrintBlock.js; updated GET /endpoint/references/invoice/:id to include direct ReferenceName _id lookup for linked Maintenance Orders; and wired InvoiceViewAdminAll.js to render and print the full GLOBAL GATE GENERAL SERVICES - ASSET CONTROL SCHEDULE below the invoice (with toolbar toggle, covering both new and already-converted invoices like INV-002854 / M-001414).',
  'Fix (v3.7.149 / Rule 250 — Unconditional Canonical Technician Sync & Strict Technician Search in Maintenance): Updated PUT /update-maintenance/:id and MaintenanceUpdateView.js to unconditionally overwrite assetControlReport.technicianName and $unset legacy technician/technicianName fields whenever technicianAssign is saved, tightened MaintenanceViewAdmin.js Technician column to read strictly canonical technicianAssign, and scoped technician-name searches in GET /maintenance-Information to canonical technicianAssign + service/customer identity so hidden note/actionTaken mentions can never cause one order to appear under two different technicians.',
  'Fix (v3.7.148 / Rule 249 — Maintenance Technician Update Sync & Accurate FC/USD Currency Display in Daily Expenses Slide-Down Panels): Stripped immutable system fields (_id, __v, tenantId) in PUT /update-maintenance/:id and synced technicianAssign + embedded assetControlReport.technicianName (with invalidateCache("/maintenance") in MaintenanceUpdateView.js) so Maintenance table, edit form, and search always match; and updated DailyRowDetailPanel.js + DailyExpenseAdminView.js to derive actual FC vs USD currency across all 5 VIEW PER DAY tables (fixing FC Payroll basicSalary, FC POS line items, and FC Payment Received currency labels).',
  'Feature (v3.7.147 / Rule 248 — Expandable Slide-Down Detail Rows in Expenses Daily Information -> VIEW PER DAY): Added smooth MUI Collapse accordion rows with chevron indicators across all 5 VIEW PER DAY tables (Expenses D-, Item Purchase IP-, PayRoll P-, POS Terminals S-, and Payment Received PAY-) via DailyRowDetailPanel.js; reuses loaded daily row data first, lazy-fetches full line items by _id on expand with in-memory caching, resets on date change, and stays cleanly hidden during printing (.no-print).',
  'Cleanup (v3.7.146 / Rule 247 — Retire Completed One-Time Repair Cards & Maintenance Endpoints): Removed the 4 completed one-time repair UI cards from /super-admin (SuperAdminConsole.js) and their 4 one-time maintenance endpoints from superAdminRoutes.js (fix-duplicate-project-numbers, fix-duplicate-purchase-numbers, cleanup-empty-drafts, backfill-project-links) while preserving all atomic counters (projectNumberUtils.js, purchaseNumberUtils.js), compound MongoDB indexes, fast _id-scoped /endpoint/references/:entityType/:id API, and forward lifecycle guardrails.',
  'Performance & Integrity (v3.7.145 / Rule 246 — Fast _id-Scoped Reference Lookups, Compound Reference Indexes, Forward Lifecycle Guardrails & Approved Empty Draft Cleanup): Added GET /endpoint/references/:entityType/:id (purchase/estimation/invoice) + compound tenantId/ReferenceName/ReferenceName2/projectId indexes across invoice, purchase, estimation & maintenance schemas; wired PurchasesViewAdminAll, EstimateViewAdminAll & InvoiceViewAdminAll to eliminate full-collection downloads and bare-number/"null" cross-linking; added projectId auto-complete sync in PUT /update-projects/:id, "null" sanitization on create, inFlightRef double-click guards on conversions, forward-pointer protection in unlockQuotationIfOrphaned (protecting Q-001686), and an Owner-only Dry-Run/Apply Empty $0.00 Draft Cleanup card in /super-admin.',
  'Feature (v3.7.144 / Rule 245 — Atomic Purchase Request Number Allocator & Owner-Only Duplicate Purchase Numbers Repair): Added server/utils/purchaseNumberUtils.js (atomic per-tenant/branch MongoDB counters allocator) wired into POST /endpoint/create-purchase with E11000 retry so duplicate PUR- numbers can never recur, plus an Owner-only Duplicate Purchase Numbers Repair (Dry-Run & Apply) endpoint (POST /api/super-admin/maintenance/fix-duplicate-purchase-numbers) and UI card in /super-admin -> GATEWAYS & MAINTENANCE that keeps Completed/Invoiced purchases on their original number and safely re-numbers Draft/Pending/Estimated duplicates.',
  'Fix (v3.7.143 / Rule 244 — Tenant CEO Grant Access Route Guard, CORS Cache-Control Preflight & Purchase ObjectId CastError): Switched /rolepermission and /grantaccess in permissionUtils.js from ggOnly to ceoOnly and granted tenant CEOs automatic access to their own tenant admin modules (strictly bounded by tenantId & tenant plan ceiling); added Cache-Control and Pragma to Express CORS allowedHeaders in server/Middleware/security.js and removed redundant client Cache-Control headers on /message and /download/version; and fixed buildMissingFieldCondition(fieldPath, true) in projectIsolationUtils.js & invoiceRoutes.js so ObjectId projectId queries never emit { projectId: "" } (eliminating HTTP 500 CastError on Project View).',
  'Security & UX (v3.7.142 / Rule 243 — Strict Multi-Tenant Isolation Audit, Neutral Logo & Template Previews, Tenant CEO Grant Access, Single-Branch Auto-Login, Autofill Suppression, Case-Sensitive Passwords & Country/Dial-Code Signup): Scoped all notification/message REST queries, Socket.IO broadcasts (emitToTenant), and localStorage badges by tenantId/userId; removed Global Gate default logo & real client/invoice fallbacks from CompanyProfile, PrintHeader & LayoutTemplateManager; enabled Grant Access for tenant CEOs (SidebarDash, GrantAccessFormView, GrantAccessUpdateView); auto-skipped Select Branch modal when only 1 branch exists in Loginadmin; suppressed Chrome credential autofill across MarketingViewAdmin, UserAccountForm & UserAccount; fixed forced uppercase CSS on all password fields (Side.css & SettingsViewAdmin); and added searchable Country + auto-syncing Dial Code phone validation on #/erp registration.',
  'Polish (v3.7.141 / Rule 242 — Prevent Browser Credential Autofill on #/erp Registration & OTP Password Fields): Added autoComplete="off" to the registration and OTP forms (and Desired Login Username) and autoComplete="new-password" to all Password & Confirm Password fields in ErpLandingFlow.js, keeping passwords masked by default on mount.',
  'Feature (v3.7.140 / Rule 241 — Persistent #/erp OTP Verification Resume, Loginadmin PENDING_VERIFICATION Redirect & Workspace Password Setup): Persisted pending OTP verification state in localStorage across reloads, added "Already registered? Enter verification code" link on #/erp, redirected PENDING_VERIFICATION users from Loginadmin straight to the OTP verification step with Resend Verification Code, and added required min-8-char Password + Confirm Password setup (with show/hide toggle) on both Registration and OTP Activation.',
  'Fix (v3.7.139 / Rule 240 — Normalized PUR- Project Linking, 2-Decimal Purchase Cost, Permanent projectId Persistence & Legacy Link Backfill): Normalized PUR-00159 / PUR-000159 token matching in projectIsolationUtils.js, invoiceRoutes.js, purchaseRoutes.js & ProjectViewInformation.js (recovering linked Purchase Requests referenced by project invoices), rounded Purchase Cost to 2 decimals in InvoiceViewAdminAll.js, persisted canonical projectId (ObjectId) on Purchase Request & Invoice create/update, and added Owner-only Link Legacy Projects & Purchase Requests Repair (Dry-Run & Apply) in /super-admin -> Gateways & Maintenance.',
  'Feature (v3.7.138 / Rule 239 — Public #/erp Resend Verification Code with 60s Cooldown): Added POST /api/saas/resend-otp (and alias /api/public/resend-otp) enforcing a 60-second per-tenant cooldown (HTTP 429 + retryAfterSeconds), generating a fresh 6-digit OTP via sendPlatformSystemEmail, and added a live 60-second countdown Resend Verification Code button with inline confirmation/error feedback directly below Verify & Activate Workspace on #/erp.',
  'Fix (v3.7.137 / Rule 238 — Restore Project View Linked Invoices & Purchase Requests + One-Click Super Admin Duplicate Project Repair): Fixed v3.7.136 regression in ProjectViewInformation.js where Quotation/Purchase ReferenceName._id links (e.g., INV-002370 referencing PUR-00159 / Q-001676) were filtered out, enhanced GET /endpoint/invoice composite PUR-XXXXX & project-name fallback matching, added a Linked Purchase Requests summary table to the Project PURCHASE tab, and added an Owner-only Dry-Run/Apply Duplicate Project Numbers Repair tool in /super-admin -> Gateways & Maintenance.',
  'Fix (v3.7.136 / Rule 237 — Duplicate Project Number Prevention & Strict _id Lookup + Fast Newest-First Project & Invoice Sidebars): Added atomic per-(tenantId, branchId) projectNumber allocation with E11000 retry loop in projectNumberUtils.js & POST /endpoint/create-projects, added safe one-time duplicate re-numbering CLI script (server/scripts/fix_duplicate_project_numbers.js), enforced strict MongoDB _id matching & white-screen fallback in ProjectViewInformation.js & ProjectNameInfo.js (sorted newest-first), and upgraded InvoiceInformation.js + GET /endpoint/invoice-Information?sidebar=true to load the latest 40 invoices with a loading spinner, Load More pagination, and debounced server-side search.',
  'Fix (v3.7.135 / Rule 236 — Message Polling ERR_TOO_MANY_REDIRECTS Cache-Bust, Electron HTTP Cache Clear & Socket.IO Session Token Fix): Added cache-busting params and no-cache headers to GET /endpoint/message polling in MessageAdminView.js (with deduplicated error logging), added Cache-Control: no-store on GET /endpoint/message in server/routes/Routes.js, cleared Electron Chromium HTTP disk cache on app ready in main.js so stale cached 301 redirects from past SSL transitions cannot trap API calls, and updated Socket.IO in MessageAdminView.js & NotificationVIewInfo.js to read sessionStorage JWT tokens (eliminating WebSocket auth failures).',
  'Fix (v3.7.134 / Rule 235 — SMTP Timeout & HTTPS API Fallback + Project Update E11000 Guard): Added strict 10s/15s timeouts, automatic port 465 SSL / port 587 STARTTLS resolution, and optional Resend/Brevo HTTPS API fallback to emailService.js with exact SMTP error code reporting in /api/super-admin/maintenance/test-email; prevented PUT /endpoint/update-projects/:id from overwriting branchId or needlessly colliding on (tenantId, branchId, projectNumber) with clean HTTP 409 conflict reporting.',
  'Release (v3.7.133 / Rule 234 — Interactive Super Admin KPIs, Payments & Revenue Ledger, SMTP Test & Public GG ERP Landing/Trial Flow): Made all /super-admin summary KPI cards interactive (filtering Client Tenants or jumping to Payments & Revenue), added PAYMENTS & REVENUE tab with Edit/Void/Delete receipts (flagging orphaned Deleted Tenant receipts & dynamically recalculating Revenue Recorded), added Platform SMTP Send Test Email diagnostics in Gateways & Maintenance, and built the public 4-step GG ERP Landing, Registration, Trial Bundle & Pricing Calculator flow at #/erp.',
  'Polish (v3.7.132 / Rule 233): Removed visible "Company Code?" link from Loginadmin & Loginemployee (keeping optional ?company= URL fallback), fixed squashed/overlapping Licensed Modules collapsible accordions in TenantFormDialog (block stacking + flexShrink: 0), and fixed Initial Password + Auto-Generate button collision on its own full-width flex row.'
];

const DOWNLOADS_DIR = path.join(__dirname, '../public/downloads');
router.use(
  express.static(DOWNLOADS_DIR, {
    setHeaders: (res, filePath) => {
      if (filePath.endsWith('.yml') || filePath.endsWith('.json')) {
        res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
      }
    }
  })
);

// Potential paths for APK file
function getAndroidApkPath() {
  const candidates = [
    path.join(__dirname, '../public/downloads/GlobalGate.apk'),
    path.join(__dirname, '../public/downloads/app-debug.apk'),
    path.join(__dirname, '../../android/app/build/outputs/apk/debug/app-debug.apk'),
    path.join(__dirname, '../../android/app/build/outputs/apk/debug/app-universal-debug.apk'),
  ];
  for (const c of candidates) {
    if (fs.existsSync(c)) return c;
  }
  return null;
}

// Potential paths for Windows Setup EXE
function getWindowsExePath() {
  const candidates = [
    path.join(__dirname, `../public/downloads/Global Gate Setup ${APP_VERSION}.exe`),
    path.join(__dirname, '../public/downloads/GlobalGateSetup.exe'),
    path.join(__dirname, `../../dist/Global Gate Setup ${APP_VERSION}.exe`),
    path.join(__dirname, '../../dist/GlobalGateSetup.exe')
  ];
  for (const c of candidates) {
    if (fs.existsSync(c)) return c;
  }
  return null;
}

// 1. Download Android APK
router.get('/android', (req, res) => {
  const apkPath = getAndroidApkPath();
  if (apkPath) {
    return res.download(apkPath, `GlobalGate-v${APP_VERSION}.apk`, (err) => {
      if (err && !res.headersSent) {
        res.status(500).send('Error downloading Android APK: ' + err.message);
      }
    });
  }

  // Fallback: If hosted on external CDN or GitHub Releases
  const githubFallback = `https://github.com/Ghadbans/GG-Project/releases/download/v${APP_VERSION}/GlobalGate-v${APP_VERSION}.apk`;
  return res.redirect(githubFallback);
});

// 2. Download Windows Installer
router.get('/windows', (req, res) => {
  const exePath = getWindowsExePath();
  if (exePath) {
    return res.download(exePath, `GlobalGate-Setup-v${APP_VERSION}.exe`, (err) => {
      if (err && !res.headersSent) {
        res.status(500).send('Error downloading Windows installer: ' + err.message);
      }
    });
  }

  // Graceful response if installer is still syncing
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  return res.status(200).send(`<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Windows Installer - Global Gate</title>
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <style>
    body { font-family: -apple-system, sans-serif; background: #0d1b2a; color: #e0e1dd; text-align: center; padding: 48px 16px; }
    .box { max-width: 500px; margin: 0 auto; background: rgba(255,255,255,0.05); padding: 32px; border-radius: 16px; border: 1px solid rgba(255,255,255,0.1); }
    h2 { color: #ffffff; margin-bottom: 12px; }
    p { color: #90e0ef; font-size: 14px; line-height: 1.6; margin-bottom: 24px; }
    a { display: inline-block; background: #00b4d8; color: #03045e; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: bold; }
  </style>
</head>
<body>
  <div class="box">
    <h2>💻 Windows Installer</h2>
    <p>The Windows Desktop installer (v${APP_VERSION}) is currently syncing with the cloud storage. In the meantime, you can use the Android App or Web Portal.</p>
    <a href="/download">&larr; Back to Downloads</a>
  </div>
</body>
</html>`);
});

// 3. API Version endpoint
router.get('/version', (req, res) => {
  const apkPath = getAndroidApkPath();
  const exePath = getWindowsExePath();
  const parts = APP_VERSION.split('.').map(n => parseInt(n, 10) || 0);
  const versionCode = (parts[0] || 0) * 10000 + (parts[1] || 0) * 100 + (parts[2] || 0);
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
  res.json({
    version: APP_VERSION,
    minSupportedVersion: MIN_SUPPORTED_VERSION,
    forceUpdate: false,
    releaseNotes: RELEASE_NOTES.slice(0, 3),
    appName: 'Global Gate Management System',
    android: {
      available: !!apkPath,
      url: '/download/android',
      directUrl: '/downloads/GlobalGate.apk',
      filename: `GlobalGate-v${APP_VERSION}.apk`,
      versionCode,
      sizeMB: apkPath ? (fs.statSync(apkPath).size / 1024 / 1024).toFixed(2) : null
    },
    windows: {
      available: !!exePath,
      url: '/download/windows',
      latestYmlUrl: '/downloads/latest.yml',
      filename: `GlobalGate-Setup-v${APP_VERSION}.exe`,
      sizeMB: exePath ? (fs.statSync(exePath).size / 1024 / 1024).toFixed(2) : null
    },
    iosWeb: {
      url: 'https://portal.globalgate.sarl/?mobile=true',
      instructions: 'Open in Safari and tap Share -> Add to Home Screen'
    }
  });
});

// 4. Download Landing Page (Beautiful Responsive HTML)
router.get('/', (req, res) => {
  const apkPath = getAndroidApkPath();
  const exePath = getWindowsExePath();
  const apkSize = apkPath ? (fs.statSync(apkPath).size / 1024 / 1024).toFixed(1) + ' MB' : 'Direct Download';
  const exeSize = exePath ? (fs.statSync(exePath).size / 1024 / 1024).toFixed(1) + ' MB' : 'Direct Download';

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
  <title>Download Global Gate App - Android, iOS & Windows</title>
  <meta name="description" content="Download the official Global Gate Management System for Android, iOS, and Windows PC.">
  <link rel="icon" type="image/png" href="https://portal.globalgate.sarl/favicon.ico">
  <style>
    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
    }
    body {
      background: linear-gradient(135deg, #0d1b2a 0%, #1b263b 50%, #0d1b2a 100%);
      color: #e0e1dd;
      min-height: 100vh;
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 24px 16px 48px;
    }
    .header {
      text-align: center;
      max-width: 680px;
      margin-bottom: 32px;
      animation: fadeIn 0.6s ease;
    }
    .logo-badge {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 72px;
      height: 72px;
      background: linear-gradient(135deg, #1a237e 0%, #283593 100%);
      border: 2px solid #3d5afe;
      border-radius: 20px;
      box-shadow: 0 8px 32px rgba(61, 90, 254, 0.35);
      font-size: 36px;
      margin-bottom: 16px;
    }
    h1 {
      font-size: 28px;
      font-weight: 800;
      color: #ffffff;
      letter-spacing: 0.5px;
      margin-bottom: 8px;
      text-transform: uppercase;
    }
    .subtitle {
      font-size: 15px;
      color: #90e0ef;
      line-height: 1.5;
    }
    .version-tag {
      display: inline-block;
      margin-top: 10px;
      background: rgba(61, 90, 254, 0.2);
      border: 1px solid rgba(61, 90, 254, 0.4);
      color: #48cae4;
      font-size: 12px;
      font-weight: 700;
      letter-spacing: 1px;
      padding: 4px 12px;
      border-radius: 20px;
    }
    .container {
      width: 100%;
      max-width: 900px;
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
      gap: 20px;
      margin-bottom: 36px;
    }
    .card {
      background: rgba(255, 255, 255, 0.04);
      backdrop-filter: blur(12px);
      -webkit-backdrop-filter: blur(12px);
      border: 1px solid rgba(255, 255, 255, 0.1);
      border-radius: 20px;
      padding: 24px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
      box-shadow: 0 10px 30px rgba(0, 0, 0, 0.25);
      position: relative;
      overflow: hidden;
    }
    .card:hover {
      transform: translateY(-4px);
      border-color: rgba(61, 90, 254, 0.5);
      box-shadow: 0 16px 40px rgba(61, 90, 254, 0.25);
    }
    .card.featured {
      border: 1.5px solid #00b4d8;
      background: rgba(0, 180, 216, 0.05);
    }
    .featured-ribbon {
      position: absolute;
      top: 14px;
      right: 14px;
      background: #00b4d8;
      color: #03045e;
      font-size: 11px;
      font-weight: 800;
      padding: 3px 8px;
      border-radius: 6px;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
    .card-icon {
      font-size: 40px;
      margin-bottom: 14px;
    }
    .card-title {
      font-size: 20px;
      font-weight: 700;
      color: #ffffff;
      margin-bottom: 6px;
    }
    .card-desc {
      font-size: 13px;
      color: #a0aec0;
      line-height: 1.4;
      margin-bottom: 20px;
    }
    .steps-box {
      background: rgba(0, 0, 0, 0.25);
      border-radius: 12px;
      padding: 12px 14px;
      margin-bottom: 20px;
      border-left: 3px solid #3d5afe;
    }
    .steps-title {
      font-size: 12px;
      font-weight: 700;
      color: #caf0f8;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      margin-bottom: 6px;
    }
    .steps-list {
      list-style-type: none;
      font-size: 12px;
      color: #cbd5e0;
      line-height: 1.6;
    }
    .steps-list li {
      margin-bottom: 4px;
      display: flex;
      align-items: flex-start;
    }
    .step-num {
      background: #1a237e;
      color: #90e0ef;
      font-weight: bold;
      width: 18px;
      height: 18px;
      border-radius: 50%;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      margin-right: 8px;
      flex-shrink: 0;
      font-size: 10px;
    }
    .btn {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 10px;
      width: 100%;
      padding: 14px 20px;
      border-radius: 12px;
      font-size: 15px;
      font-weight: 700;
      text-decoration: none;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      cursor: pointer;
      transition: all 0.2s ease;
      border: none;
    }
    .btn-android {
      background: linear-gradient(135deg, #00b4d8 0%, #0077b6 100%);
      color: #ffffff;
      box-shadow: 0 6px 20px rgba(0, 180, 216, 0.4);
    }
    .btn-android:hover {
      background: linear-gradient(135deg, #48cae4 0%, #0096c7 100%);
      box-shadow: 0 8px 24px rgba(72, 202, 228, 0.5);
    }
    .btn-ios {
      background: linear-gradient(135deg, #3d5afe 0%, #1a237e 100%);
      color: #ffffff;
      box-shadow: 0 6px 20px rgba(61, 90, 254, 0.35);
    }
    .btn-ios:hover {
      background: linear-gradient(135deg, #536dfe 0%, #283593 100%);
      box-shadow: 0 8px 24px rgba(83, 109, 254, 0.45);
    }
    .btn-win {
      background: linear-gradient(135deg, #023e8a 0%, #001233 100%);
      color: #caf0f8;
      border: 1px solid #3d5afe;
    }
    .btn-win:hover {
      background: linear-gradient(135deg, #03045e 0%, #002855 100%);
      color: #ffffff;
    }
    .meta-info {
      text-align: center;
      font-size: 11px;
      color: #6c757d;
      margin-top: 8px;
    }
    .footer {
      text-align: center;
      max-width: 600px;
      font-size: 12px;
      color: #64748b;
      margin-top: auto;
      line-height: 1.6;
    }
    .footer a {
      color: #48cae4;
      text-decoration: none;
    }
    @keyframes fadeIn {
      from { opacity: 0; transform: translateY(-10px); }
      to { opacity: 1; transform: translateY(0); }
    }
  </style>
</head>
<body>
  <div class="header">
    <div class="logo-badge">🏛️</div>
    <h1>Global Gate Management</h1>
    <p class="subtitle">Direct downloads for your phone, tablet, and computer. Instant setup without app store waiting.</p>
    <div class="version-tag">SYSTEM VERSION v${APP_VERSION} (CLOUD WHATSAPP & MULTI-DEVICE EDITION)</div>
  </div>

  <div class="container">
    <!-- Android Card -->
    <div class="card featured">
      <div class="featured-ribbon">Direct APK</div>
      <div>
        <div class="card-icon">🤖</div>
        <div class="card-title">Android Phone & Tablet</div>
        <div class="card-desc">Install directly on any Android smartphone or tablet. Fast, lightweight, and works seamlessly with your camera for receipts and barcode scanning.</div>
        
        <div class="steps-box">
          <div class="steps-title">3-Step Install Guide</div>
          <ul class="steps-list">
            <li><span class="step-num">1</span> Tap "Download Android App" below.</li>
            <li><span class="step-num">2</span> Open downloaded <code>GlobalGate.apk</code>.</li>
            <li><span class="step-num">3</span> If prompted, tap <i>Settings</i> &rarr; enable <i>Allow from this source</i> &rarr; tap <b>Install</b>!</li>
          </ul>
        </div>
      </div>

      <div>
        <a href="/download/android" class="btn btn-android" download>
          <span>⬇️</span> Download Android App (.APK)
        </a>
        <div class="meta-info">File: GlobalGate-v${APP_VERSION}.apk • ${apkSize}</div>
      </div>
    </div>

    <!-- Apple iOS Card -->
    <div class="card">
      <div>
        <div class="card-icon">🍏</div>
        <div class="card-title">iPhone & iPad (iOS)</div>
        <div class="card-desc">Full native-like experience on Apple devices. Runs in full-screen mode without browser tabs or address bar.</div>
        
        <div class="steps-box">
          <div class="steps-title">Instant Setup (No App Store)</div>
          <ul class="steps-list">
            <li><span class="step-num">1</span> Tap "Open on iPhone / iPad" below.</li>
            <li><span class="step-num">2</span> Tap the <b>Share</b> button in Safari (📤).</li>
            <li><span class="step-num">3</span> Scroll down and tap <b>"Add to Home Screen"</b> (➕).</li>
            <li><span class="step-num">4</span> Tap <b>Add</b>. Global Gate appears on your home screen!</li>
          </ul>
        </div>
      </div>

      <div>
        <a href="https://portal.globalgate.sarl/?mobile=true" target="_blank" class="btn btn-ios">
          <span>🚀</span> Open on iPhone / iPad
        </a>
        <div class="meta-info">Safari PWA • Instant Cloud Connection</div>
      </div>
    </div>

    <!-- Windows Card -->
    <div class="card">
      <div>
        <div class="card-icon">💻</div>
        <div class="card-title">Windows PC (Desktop)</div>
        <div class="card-desc">Full 64-bit desktop edition with offline sync, native thermal receipt printer support, cash drawer integration, and keyboard shortcuts.</div>
        
        <div class="steps-box">
          <div class="steps-title">Desktop Installation</div>
          <ul class="steps-list">
            <li><span class="step-num">1</span> Download the installer below.</li>
            <li><span class="step-num">2</span> Run <code>GlobalGateSetup.exe</code>.</li>
            <li><span class="step-num">3</span> Global Gate starts immediately with desktop shortcut.</li>
          </ul>
        </div>
      </div>

      <div>
        <a href="/download/windows" class="btn btn-win">
          <span>⬇️</span> Download for Windows (PC)
        </a>
        <div class="meta-info">Installer: GlobalGate-Setup-v${APP_VERSION}.exe • ${exeSize}</div>
      </div>
    </div>
  </div>

  <div class="footer">
    <p>Global Gate S.A.R.L. &copy; 2026. All rights reserved.</p>
    <p>Connected to Live Production Server • <a href="https://portal.globalgate.sarl">Open Web Portal</a> • <a href="https://api.globalgate.sarl/status">API Health</a></p>
  </div>
</body>
</html>`;

  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.send(html);
});

module.exports = router;