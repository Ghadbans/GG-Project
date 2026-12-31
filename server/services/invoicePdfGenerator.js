const path = require('path');
const fs = require('fs');
const PDFDocument = require('pdfkit');
const { normalizeCurrencyConfig, formatMoneyServer } = require('../utils/currencyUtils');
let PdfLibDocument = null;
try {
  ({ PDFDocument: PdfLibDocument } = require('pdf-lib'));
} catch (_) {
  PdfLibDocument = null;
}

const DEFAULT_COMPANY_INFO = {
  companyName: '',
  rccm: '',
  natId: '',
  registrationFields: [],
  taxConfig: { enabled: true, label: 'TVA', defaultRate: 16, defaultMode: 'excluded' },
  address: '',
  province: '',
  country: '',
  email: '',
  phone: '',
  phones: [],
  website: '',
  bankName: '',
  bankEntitled: '',
  bankAccount: '',
  bankSwift: '',
  mobileMoneyDetails: [],
  logoBuffer: null,
};

function formatCurrency(val, currency = 'USD', currencyConfig = null) {
  return formatMoneyServer(val, currency, currencyConfig);
}

function safeString(val, fallback = '') {
  if (val === null || val === undefined) return fallback;
  if (typeof val === 'object') {
    return safeString(val.Customer || val.customerName || val.name || fallback);
  }
  const s = String(val).trim();
  return s.toLowerCase() === 'empty' ? fallback : (s || fallback);
}

function formatDate(raw) {
  if (!raw) return '';
  const d = new Date(raw);
  if (isNaN(d.getTime())) return String(raw);
  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const year = d.getFullYear();
  return `${day}/${month}/${year}`;
}

/**
 * Deduplicates RCCM / ID NAT prefixes so headers never render "RCCM RCM ..." or "ID NAT ID NAT ..." (Rule 222).
 */
function formatRccmLine(rawVal) {
  let clean = String(rawVal || '').trim();
  if (!clean) return '';
  // Strip any accidental doubled prefix like "RCCM RCM ..." or "RCCM RCCM ..."
  clean = clean.replace(/^(?:r(?:c)?cm\s+)+/i, '').trim();
  return clean ? `RCCM ${clean}`.toUpperCase() : '';
}

function formatNatIdLine(rawVal) {
  let clean = String(rawVal || '').trim();
  if (!clean) return '';
  clean = clean.replace(/^(?:id\s*nat\s+)+/i, '').trim();
  return clean ? `ID NAT ${clean}`.toUpperCase() : '';
}

function resolveRegistrationLinesForPdf(source) {
  const custom = Array.isArray(source?.registrationFields) ? source.registrationFields : [];
  if (custom.length > 0) {
    return custom
      .slice(0, 4)
      .map((f) => {
        const label = String(f?.label || '').trim();
        let value = String(f?.value || '').trim();
        if (!label && !value) return '';
        if (label && value) {
          if (/^rccm$/i.test(label)) return formatRccmLine(value);
          if (/^id\s*nat$/i.test(label)) return formatNatIdLine(value);
          const escaped = label.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
          if (new RegExp(`^${escaped}\\s+`, 'i').test(value)) return value.toUpperCase();
          return `${label}: ${value}`.toUpperCase();
        }
        return (value || label).toUpperCase();
      })
      .filter(Boolean);
  }
  return [formatRccmLine(source?.rccm), formatNatIdLine(source?.natId)].filter(Boolean);
}

/**
 * Resolves live company/branch branding from hydrated companyProfileSchema (with clean neutral defaults).
 */
function resolveCompanyHeaderInfo(record) {
  const profile = record?._companyProfile;
  const branchId = String(record?.branchId || 'HQ').trim().toUpperCase();
  let source = profile || null;
  if (profile && branchId && branchId !== 'HQ' && branchId !== 'ALL' && Array.isArray(profile.branches)) {
    const matched = profile.branches.find(
      (b) => String(b?.branchId || '').trim().toUpperCase() === branchId
    );
    if (matched) {
      source = { ...profile, ...matched };
    }
  }

  let logoBuffer = null;
  const rawLogo = source?.logo;
  if (typeof rawLogo === 'string' && /^data:image\/(png|jpeg|jpg);base64,/i.test(rawLogo)) {
    try {
      const b64 = rawLogo.replace(/^data:image\/[a-zA-Z0-9.+-]+;base64,/, '');
      logoBuffer = Buffer.from(b64, 'base64');
    } catch (_) {
      logoBuffer = null;
    }
  }

  const allPhones = [
    safeString(source?.phone, ''),
    ...(Array.isArray(source?.phones) ? source.phones.map((p) => safeString(p, '')) : []),
  ].filter(Boolean);
  const phoneJoined = [...new Set(allPhones)].join(' / ').toUpperCase();

  const taxCfg = {
    enabled: source?.taxConfig?.enabled !== false,
    label: safeString(source?.taxConfig?.label, 'TVA').toUpperCase(),
    defaultRate: Number.isFinite(Number(source?.taxConfig?.defaultRate)) ? Number(source.taxConfig.defaultRate) : 16,
    defaultMode: source?.taxConfig?.defaultMode === 'included' ? 'included' : 'excluded',
  };

  return {
    companyName: safeString(source?.companyName, '').toUpperCase(),
    rccmLine: formatRccmLine(source?.rccm),
    natIdLine: formatNatIdLine(source?.natId),
    registrationLines: resolveRegistrationLinesForPdf(source),
    taxConfig: taxCfg,
    currencyConfig: normalizeCurrencyConfig(source?.currencyConfig),
    address: safeString(source?.address, '').toUpperCase(),
    province: safeString(source?.province, '').toUpperCase(),
    country: safeString(source?.country, '').toUpperCase(),
    email: safeString(source?.email, '').toUpperCase(),
    phone: phoneJoined,
    website: safeString(source?.website, '').toUpperCase(),
    bankName: safeString(source?.bankName, '').toUpperCase(),
    bankEntitled: safeString(source?.entitled || source?.bankAccountName || source?.companyName, '').toUpperCase(),
    bankAccount: safeString(source?.bankAccount || source?.bankAccountNumber, '').toUpperCase(),
    bankSwift: safeString(source?.codeSwift || source?.swiftCode, '').toUpperCase(),
    mobileMoneyDetails: Array.isArray(source?.mobileMoneyDetails) ? source.mobileMoneyDetails : [],
    logoBuffer,
  };
}

/**
 * Resolves full customer billing name (respecting customerType) and full billing address
 * (street + city + country) matching desktop Print-to-PDF templates (Rule 206).
 */
function resolveCustomerDisplay(cust, fallbackAddress = 'DRC CONGO, KOLWEZI') {
  if (!cust) {
    return { custName: 'VALUED CUSTOMER', custAddress: fallbackAddress, custCity: '' };
  }
  if (typeof cust === 'string') {
    return { custName: safeString(cust, 'VALUED CUSTOMER').toUpperCase(), custAddress: fallbackAddress, custCity: '' };
  }
  const cType = String(cust.customerType || '').trim().toLowerCase();
  const rawName = cType === 'business'
    ? (cust.Customer || cust.companyName || cust.customerName || cust.customerFullName || 'VALUED CUSTOMER')
    : (cust.Customer || cust.customerName || cust.customerFullName || cust.companyName || 'VALUED CUSTOMER');
  const custName = safeString(rawName, 'VALUED CUSTOMER').toUpperCase();

  const addrParts = [];
  const pushPart = (p) => {
    const clean = safeString(p, '').toUpperCase();
    if (!clean) return;
    if (addrParts.some((existing) => existing.includes(clean))) return;
    addrParts.push(clean);
  };
  pushPart(cust.billingAddress || cust.address);
  pushPart(cust.billingCity || cust.city);
  pushPart(cust.billingCountry || cust.country);

  const custAddress = addrParts.length > 0 ? addrParts.join(', ') : fallbackAddress;
  const custCity = safeString(cust.billingCity || cust.city, '').toUpperCase();
  return { custName, custAddress, custCity };
}

/**
 * Builds canonical normalized line-item and summary render data for Invoice or Quotation PDFs (Rule 206 & Rule 222).
 * Properly detects full-width merged section header rows (e.g., "SERVICE SCOPE OF WORK") matching InvoiceViewAdminAll & EstimateViewAdminAll.
 */
function buildDocumentPdfModel(record, docType = 'invoice') {
  const isQuote = String(docType || '').toLowerCase() === 'quotation';
  const tenantCurrCfg = normalizeCurrencyConfig(record?._companyProfile?.currencyConfig);
  // Honor immutable transaction snapshot (currencyCode) first, then legacy currency, then tenant primary
  const currency = safeString(record?.currencyCode || record?.currency, tenantCurrCfg.primary.code).toUpperCase();
  const { custName, custAddress, custCity } = resolveCustomerDisplay(record?.customerName);

  const docNum = isQuote
    ? (typeof record?.estimateNumber === 'number'
      ? `Q-${String(record.estimateNumber).padStart(6, '0')}`
      : safeString(record?.estimateNumber, 'Q-000000'))
    : (typeof record?.invoiceNumber === 'number'
      ? `INV-${String(record.invoiceNumber).padStart(6, '0')}`
      : safeString(record?.invoiceNumber, 'INV-000000'));

  const docDate = formatDate(
    isQuote
      ? (record?.estimateDate || record?.dateField || new Date())
      : (record?.invoiceDate || record?.dateField || new Date())
  );
  const dueDate = isQuote
    ? ''
    : formatDate(record?.invoiceDueDate || record?.dueDateField || record?.invoiceDate || new Date());

  const subject = safeString(isQuote ? record?.estimateSubject : record?.invoiceSubject, '').toUpperCase();
  const defect = safeString(
    isQuote
      ? (record?.estimateDefect || record?.defect)
      : (record?.invoiceDefect || record?.defect),
    ''
  ).toUpperCase();
  const action = safeString(record?.actionTaken || record?.action, '').toUpperCase();
  const topNote = safeString(
    record?.noteInfo || (isQuote ? record?.estimateNote : record?.invoiceNote) || '',
    ''
  ).toUpperCase();

  const rawItems = Array.isArray(record?.items) && record.items.length > 0
    ? record.items
    : (Array.isArray(record?.itemInfo) && record.itemInfo.length > 0 ? record.itemInfo : []);

  const normalizedItems = rawItems.map((item) => {
    const rawName = typeof item?.itemName === 'string'
      ? item.itemName
      : (item?.itemName?.itemName || item?.itemName?.name || '');
    const cleanRawName = String(rawName || '').trim();
    const hasItemId = Boolean(item?.itemName && typeof item.itemName === 'object' && item.itemName._id);
    const isEmptyItemName = !cleanRawName || cleanRawName.toLowerCase() === 'empty';
    const newDescText = safeString(item?.newDescription, '');
    const itemDescText = safeString(item?.itemDescription, '');
    const isLaborFees = itemDescText.toLowerCase() === 'labor fees';

    // Rule 222: Exact parity with InvoiceViewAdminAll.js (line 1826) & EstimateViewAdminAll.js (line 1037):
    // When newDescription is non-empty and itemName is empty / missing _id, render as a full-width merged section header row
    // with NO qty, NO rate, NO discount, and NO total.
    const isSectionHeader = !isLaborFees && Boolean(newDescText) && (!hasItemId || isEmptyItemName);

    if (isSectionHeader) {
      return {
        isSectionHeader: true,
        isLaborFees: false,
        sectionTitle: newDescText.toUpperCase(),
        displayName: newDescText.toUpperCase(),
        displayDesc: '',
        qty: 0,
        unit: '',
        qtyLabel: '',
        rate: 0,
        discount: 0,
        discountLabel: '',
        lineTotal: 0,
      };
    }

    const isManual = isEmptyItemName;
    const userManualText = itemDescText || newDescText;
    const displayName = isManual ? (userManualText || 'ITEM') : cleanRawName;
    const displayDesc = isManual ? '' : itemDescText;

    const qty = Number(item?.itemQty ?? item?.itemQuantity ?? item?.quantity ?? 1);
    const unitRaw = safeString(item?.unit || item?.itemUnit || item?.itemName?.unit || '', '').toUpperCase();
    const qtyLabel = unitRaw ? `${qty} ${unitRaw}` : `${qty}`;
    const rate = Number(item?.itemRate ?? item?.itemSellingPrice ?? item?.rate ?? item?.price ?? 0);
    const discount = Number(item?.itemDiscount ?? item?.discount ?? 0);
    const computedAmount = Math.round(((qty * rate * (1 - discount / 100)) + Number.EPSILON) * 100) / 100;
    const hasExplicitAmount = item?.itemAmount !== undefined && item?.itemAmount !== null && item?.itemAmount !== '';
    const lineTotal = hasExplicitAmount ? Number(item.itemAmount) : computedAmount;

    return {
      isSectionHeader: false,
      isLaborFees,
      sectionTitle: '',
      displayName: displayName.toUpperCase(),
      displayDesc: displayDesc.toUpperCase(),
      qty,
      unit: unitRaw,
      qtyLabel,
      rate,
      discount,
      discountLabel: `%${discount}`,
      lineTotal,
    };
  });

  const showDiscount = normalizedItems.some((it) => !it.isSectionHeader && Number(it.discount || 0) > 0);
  const computedSubTotal = Math.round(
    (normalizedItems.reduce((s, it) => s + (it.isSectionHeader ? 0 : (Number(it.lineTotal) || 0)), 0) + Number.EPSILON) * 100
  ) / 100;

  const subTotal = record?.subTotal !== undefined && record?.subTotal !== null && record?.subTotal !== ''
    ? Number(record.subTotal)
    : computedSubTotal;
  const tax = Number(record?.tax ?? (isQuote ? record?.total : 0) ?? 0);
  const hasTva = Boolean(record?.CheckTvA || tax > 0);
  const shipping = Number(record?.shipping ?? 0);
  const adjustmentNumber = Number(record?.adjustmentNumber ?? 0);
  const totalInvoice = record?.totalInvoice !== undefined && record?.totalInvoice !== null && record?.totalInvoice !== ''
    ? Number(record.totalInvoice)
    : Math.round(((subTotal + (hasTva ? tax : 0) + shipping + adjustmentNumber) + Number.EPSILON) * 100) / 100;
  const paid = isQuote ? 0 : Number(record?.paid ?? record?.amountPaid ?? record?.total ?? 0);
  const balanceDue = isQuote
    ? totalInvoice
    : Number(record?.balanceDue !== undefined ? record.balanceDue : (totalInvoice - paid));
  const totalWords = safeString(record?.totalW, '') || numberToWords(totalInvoice);

  return {
    isQuote,
    currency,
    docNum,
    docDate,
    dueDate,
    custName,
    custAddress,
    custCity,
    subject,
    defect,
    action,
    topNote,
    items: normalizedItems,
    showDiscount,
    subTotal,
    tax,
    hasTva,
    shipping,
    adjustmentLabel: safeString(record?.adjustment, 'ADJUSTMENT').toUpperCase(),
    adjustmentNumber,
    totalInvoice,
    paid,
    balanceDue,
    totalWords: totalWords.toUpperCase(),
    footerNote: safeString(
      record?.note,
      isQuote ? 'WE LOOK FORWARD TO THE OPPORTUNITY TO DO BUSINESS WITH YOU.' : 'THANKS FOR YOUR BUSINESS.'
    ).toUpperCase(),
    terms: safeString(
      record?.terms,
      isQuote
        ? 'QUOTE VALID FOR 7 DAYS (SUBJECT TO STOCK/MARKET CHANGES). PAYMENT: 50% DEPOSIT / 40% MID-PROJECT / 10% UPON COMPLETION. ALL MATERIAL SALES ARE FINAL. WE ARE NOT RESPONSIBLE FOR LOSS, THEFT, OR DAMAGE CAUSED BY DEFECTIVE PARTS OR EXTERNAL FACTORS.'
        : 'ESTIMATES ARE FOR LABOR AND ADDITIONAL MATERIAL ONLY, MATERIALS SOLD ARE NEITHER TAKEN BACK OR EXCHANGED WE WILL NOT BE RESPONSIBLE FOR LOSS OR DAMAGE CAUSED BY FIRE, THEFT, TESTING, DEFECTED SPARE PARTS, OR ANY OTHER CAUSE BEYOND OUR CONTROL.'
    ).toUpperCase(),
  };
}

function numberToWords(num) {
  const a = ['', 'ONE ', 'TWO ', 'THREE ', 'FOUR ', 'FIVE ', 'SIX ', 'SEVEN ', 'EIGHT ', 'NINE ', 'TEN ', 'ELEVEN ', 'TWELVE ', 'THIRTEEN ', 'FOURTEEN ', 'FIFTEEN ', 'SIXTEEN ', 'SEVENTEEN ', 'EIGHTEEN ', 'NINETEEN '];
  const b = ['', '', 'TWENTY', 'THIRTY', 'FORTY', 'FIFTY', 'SIXTY', 'SEVENTY', 'EIGHTY', 'NINETY'];

  function convertNumber(n) {
    if (n === 0) return 'ZERO';
    function inWords(val) {
      let str = '';
      if (val > 999999) {
        str += inWords(Math.floor(val / 1000000)) + ' MILLION ';
        val %= 1000000;
      }
      if (val > 999) {
        str += inWords(Math.floor(val / 1000)) + ' THOUSAND ';
        val %= 1000;
      }
      if (val > 99) {
        str += inWords(Math.floor(val / 100)) + ' HUNDRED ';
        val %= 100;
      }
      if (val > 19) {
        str += b[Math.floor(val / 10)] + ' ' + a[val % 10];
      } else if (val > 0) {
        str += a[val];
      }
      return str.trim();
    }
    return inWords(n);
  }

  const n = Number(num || 0);
  const dollars = Math.floor(n);
  const cents = Math.round((n - dollars) * 100);
  const dollarWord = convertNumber(dollars);
  const centWord = cents > 0 ? convertNumber(cents) : 'ZERO';
  return `${dollarWord} AND ${centWord} CENTS`;
}

function drawCompanyHeader(doc, title, companyInfo = DEFAULT_COMPANY_INFO) {
  const info = companyInfo || DEFAULT_COMPANY_INFO;
  const logoPath = path.resolve(__dirname, '../assets/logo.png');
  let logoDrawn = false;
  if (info.logoBuffer) {
    try {
      doc.image(info.logoBuffer, 32, 24, { fit: [135, 54] });
      logoDrawn = true;
    } catch (_) {}
  }
  if (!logoDrawn && (!info.companyName || info.companyName.includes('GLOBAL GATE')) && fs.existsSync(logoPath)) {
    try {
      doc.image(logoPath, 32, 24, { fit: [135, 54] });
      logoDrawn = true;
    } catch (_) {}
  }
  if (!logoDrawn && info.companyName) {
    doc.fillColor('#093170').fontSize(14).font('Helvetica-Bold').text(info.companyName, 32, 30, { width: 260 });
  }

  if (info.companyName) {
    doc.fillColor('#093170').fontSize(9.5).font('Helvetica-Bold').text(info.companyName, 330, 24, { width: 235, align: 'right' });
  }
  doc.fillColor('#475569').fontSize(7.2).font('Helvetica');
  let hy = 35;
  const regLines = Array.isArray(info.registrationLines) && info.registrationLines.length > 0
    ? info.registrationLines
    : [info.rccmLine || formatRccmLine(info.rccm), info.natIdLine || formatNatIdLine(info.natId)].filter(Boolean);
  const headerLines = [
    ...regLines,
    info.address,
    info.province,
    info.country,
  ].filter(Boolean);
  for (const line of headerLines) {
    doc.text(line, 330, hy, { width: 235, align: 'right' });
    hy += 9.5;
  }

  const ruleY = Math.max(84, hy + 2);
  doc.rect(32, ruleY, 533, 1.2).fill('#093170');
  if (title) {
    doc.fillColor('#093170').fontSize(12.5).font('Helvetica-Bold').text(title, 32, ruleY + 6, { width: 533, align: 'center', characterSpacing: 1.5 });
    return ruleY + 24;
  }
  return ruleY + 8;
}

function drawBankDetailsBlock(doc, startY, companyInfo = DEFAULT_COMPANY_INFO) {
  const info = companyInfo || DEFAULT_COMPANY_INFO;
  let y = startY;
  const hasBank = Boolean(info.bankName || info.bankAccount || info.bankSwift);
  if (hasBank) {
    if (info.bankName) {
      doc.fillColor('#093170').fontSize(7.2).font('Helvetica-Bold').text(`BANK: ${info.bankName}`, 32, y);
      y += 9.5;
    }
    doc.fillColor('#334155').fontSize(7.2).font('Helvetica');
    if (info.bankEntitled) {
      doc.text(`ENTITLED: ${info.bankEntitled}`, 32, y);
      y += 9.5;
    }
    if (info.bankAccount) {
      doc.text(`BANK ACCOUNT: ${info.bankAccount}`, 32, y);
      y += 9.5;
    }
    if (info.bankSwift) {
      doc.text(`CODE SWIFT: ${info.bankSwift}`, 32, y);
      y += 9.5;
    }
  }
  const mmList = Array.isArray(info.mobileMoneyDetails) ? info.mobileMoneyDetails.filter((m) => m && (m.provider || m.accountNumber)) : [];
  if (mmList.length > 0) {
    doc.fillColor('#334155').fontSize(7.0).font('Helvetica');
    for (const mm of mmList.slice(0, 3)) {
      const line = [mm.provider, mm.accountName, mm.accountNumber].filter(Boolean).join(' — ').toUpperCase();
      if (line) {
        doc.text(line, 32, y);
        y += 9;
      }
    }
  }
  return y > startY ? y + 4 : startY;
}

function drawCompanyFooter(doc, companyInfo = DEFAULT_COMPANY_INFO) {
  const info = companyInfo || DEFAULT_COMPANY_INFO;
  const emailText = info.email || '';
  const phoneText = info.phone || '';
  const webText = info.website || '';
  if (!emailText && !phoneText && !webText) return;

  doc.rect(32, 792, 533, 0.8).fill('#093170');
  const emailIconPath = 'M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z';
  const phoneIconPath = 'M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z';
  const webIconPath = 'M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zm6.93 6h-2.95c-.32-1.25-.78-2.45-1.38-3.56 1.84.63 3.37 1.91 4.33 3.56zM12 4.04c.83 1.2 1.48 2.53 1.91 3.96h-3.82c.43-1.43 1.08-2.76 1.91-3.96zM4.26 14C4.1 13.36 4 12.69 4 12s.1-1.36.26-2h3.38c-.08.66-.14 1.32-.14 2 0 .68.06 1.34.14 2H4.26zm.82 2h2.95c.32 1.25.78 2.45 1.38 3.56-1.84-.63-3.37-1.9-4.33-3.56zm2.95-8H5.08c.96-1.66 2.49-2.93 4.33-3.56C8.81 5.55 8.35 6.75 8.03 8zM12 19.96c-.83-1.2-1.48-2.53-1.91-3.96h3.82c-.43 1.43-1.08 2.76-1.91 3.96zM14.34 14H9.66c-.09-.66-.16-1.32-.16-2 0-.68.07-1.35.16-2h4.68c.09.65.16 1.32.16 2 0 .68-.07 1.34-.16 2zm.25 5.56c.6-1.11 1.06-2.31 1.38-3.56h2.95c-.96 1.65-2.49 2.93-4.33 3.56zM16.36 14c.08-.66.14-1.32.14-2 0-.68-.06-1.34-.14-2h3.38c.16.64.26 1.31.26 2s-.1 1.36-.26 2h-3.38z';
  const drawIcon = (svgPath, x, y, size, color) => {
    doc.save();
    doc.translate(x, y);
    doc.scale(size / 24);
    doc.path(svgPath).fillColor(color).fill();
    doc.restore();
  };

  doc.fontSize(7.2).font('Helvetica-Bold');
  const iconSize = 8.2;
  const iconGap = 4;
  const secGap = 18;
  const items = [
    emailText ? { icon: emailIconPath, text: emailText, w: doc.widthOfString(emailText) } : null,
    phoneText ? { icon: phoneIconPath, text: phoneText, w: doc.widthOfString(phoneText) } : null,
    webText ? { icon: webIconPath, text: webText, w: doc.widthOfString(webText) } : null,
  ].filter(Boolean);

  const totalFooterW = items.reduce((sum, it, idx) => sum + iconSize + iconGap + it.w + (idx > 0 ? secGap : 0), 0);
  let curFootX = 32 + Math.max(0, (533 - totalFooterW) / 2);
  const footY = 800;

  for (const it of items) {
    drawIcon(it.icon, curFootX, footY - 0.5, iconSize, '#093170');
    curFootX += iconSize + iconGap;
    doc.fillColor('#093170').text(it.text, curFootX, footY, { lineBreak: false });
    curFootX += it.w + secGap;
  }
}

/**
 * Shared compact Cover Letter / Maintenance Report page renderer (Rule 194 & Rule 222).
 * Tightened spacing keeps "The Management / GLOBAL GATE SARL" cleanly on the same page.
 */
function drawCoverLetterPage(doc, { record, companyInfo, docType, docNum, docDate, custName, custAddress, custCity, subject }) {
  const letterBody = typeof record?.attachedLetter === 'string' ? record.attachedLetter.trim() : '';
  if (record?.includeLetter !== true || !letterBody) return;

  doc.addPage({ size: 'A4', margins: { top: 24, bottom: 24, left: 32, right: 32 } });
  let clY = drawCompanyHeader(doc, '', companyInfo);

  const rawDate = new Date(
    docType === 'quotation'
      ? (record.estimateDate || record.dateField || new Date())
      : (record.invoiceDate || record.dateField || new Date())
  );
  const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const longDateStr = !isNaN(rawDate.getTime())
    ? `${String(rawDate.getDate()).padStart(2, '0')} ${monthNames[rawDate.getMonth()]} ${rawDate.getFullYear()}`
    : docDate;

  doc.fillColor('#1e293b').fontSize(9).font('Helvetica')
    .text(`Kolwezi, le ${longDateStr}`, 32, clY, { width: 533, align: 'right' });
  clY += 15;

  doc.fillColor('#0f172a').fontSize(9.5).font('Helvetica-Bold').text(`To: ${custName}`, 36, clY, { width: 525 });
  clY = doc.y + 2;
  if (custAddress) {
    doc.fillColor('#1e293b').fontSize(8.8).font('Helvetica').text(custAddress, 36, clY, { width: 525 });
    clY = doc.y + 2;
  }
  if (custCity && (!custAddress || !custAddress.includes(custCity))) {
    doc.fillColor('#1e293b').fontSize(8.8).font('Helvetica').text(custCity, 36, clY, { width: 525 });
    clY = doc.y + 2;
  }

  clY += 5;
  const labelPrefix = docType === 'quotation' ? 'Quotation' : 'Invoice';
  const clSubject = `Subject: ${labelPrefix} ${docNum}${subject ? ` - ${subject}` : ''}`;
  doc.fillColor('#30368a').fontSize(9.8).font('Helvetica-Bold')
    .text(clSubject, 36, clY, { width: 525, underline: true });
  clY = doc.y + 8;

  // Render body with tightened typography so full-page reports + signature stay on 1 page
  doc.fillColor('#222222').fontSize(9.2).font('Times-Roman')
    .text(letterBody, 36, clY, { width: 525, align: 'justify', lineGap: 1.8 });

  let sigY = doc.y + 14;
  if (sigY > 756) {
    drawCompanyFooter(doc, companyInfo);
    doc.addPage({ size: 'A4', margins: { top: 24, bottom: 24, left: 32, right: 32 } });
    sigY = 48;
  }
  doc.fillColor('#0f172a').fontSize(9.5).font('Helvetica-Bold')
    .text('The Management', 36, sigY, { width: 525, align: 'right' });
  if (companyInfo.companyName) {
    doc.fillColor('#30368a').fontSize(9.5).font('Helvetica-Bold')
      .text(companyInfo.companyName, 36, sigY + 13, { width: 525, align: 'right' });
  }

  drawCompanyFooter(doc, companyInfo);
}

/**
 * Rule 252: Draws the full Asset Control Schedule (Header Matrix, 13-column Units Table with automatic
 * page-break header repetition & summary row, optional Notes, and 3-column Signatures) onto dedicated A4 pages.
 */
function drawAssetControlSchedulePages(doc, { record, companyInfo, docNum, docDate, custName }) {
  const report = record?.assetControlReport;
  if (record?.includeAssetControl !== true || !report || typeof report !== 'object') return;
  const units = Array.isArray(report.units) ? report.units : [];
  if (units.length === 0) return;

  const defaults = record?._assetControlDefaults || {};
  const deepCount = units.filter((u) => u && u.deepCleaning).length;
  const softCount = units.filter((u) => u && u.softCleaning).length;
  const corrCount = units.filter((u) => u && u.correctiveMaintenance).length;
  const reactCount = units.filter((u) => u && u.reactiveMaintenance).length;

  const preparedBy = safeString(report.preparedBy, custName || '-');
  const visitDateStr = formatDate(report.dateOfVisit || defaults.defaultDate) || docDate || '-';
  const refNo = safeString(report.refNo, defaults.defaultRefNo || docNum || '-');
  const subjectStr = safeString(report.subject, 'ASSETS REPORT');
  const techName = safeString(report.technicianName, defaults.defaultTechnician || '-');
  const bannerCompany = (companyInfo?.companyName && !/^global gate sarl$/i.test(companyInfo.companyName.trim()))
    ? companyInfo.companyName.toUpperCase()
    : 'GLOBAL GATE GENERAL SERVICES';

  const startX = 28;
  const tableW = 539;
  const cols = [
    { label: '#', w: 18, align: 'center' },
    { label: 'ITEM TYPE', w: 54, align: 'left' },
    { label: 'BRAND', w: 46, align: 'left' },
    { label: 'MODEL NO', w: 46, align: 'left' },
    { label: 'SERIAL NO', w: 48, align: 'left' },
    { label: 'DATE OF\nVISIT', w: 42, align: 'center' },
    { label: 'LOCATION', w: 42, align: 'left' },
    { label: 'REPAIR\nHIST.', w: 34, align: 'left' },
    { label: 'DEEP', w: 22, align: 'center' },
    { label: 'SOFT', w: 22, align: 'center' },
    { label: 'CORR.', w: 22, align: 'center' },
    { label: 'REACT.', w: 24, align: 'center' },
    { label: 'CLEANING NOTES', w: 119, align: 'left' },
  ];

  const drawUnitsHeader = (yPos) => {
    const hdrH = 22;
    doc.rect(startX, yPos, tableW, hdrH).fillAndStroke('#1e293b', '#0f172a');
    let cx = startX;
    doc.fillColor('#ffffff').font('Helvetica-Bold').fontSize(6);
    for (const c of cols) {
      doc.rect(cx, yPos, c.w, hdrH).stroke('#334155');
      doc.text(c.label, cx + 1.5, yPos + (c.label.includes('\n') ? 4 : 7.5), { width: c.w - 3, align: 'center', lineGap: 1 });
      cx += c.w;
    }
    return yPos + hdrH;
  };

  doc.addPage({ size: 'A4', margins: { top: 24, bottom: 24, left: 28, right: 28 } });
  let y = drawCompanyHeader(doc, '', companyInfo);

  // Blue Title Banner
  doc.roundedRect(startX, y, tableW, 22, 3).fill('#1e3a8a');
  doc.fillColor('#ffffff').font('Helvetica-Bold').fontSize(9.5)
    .text(`${bannerCompany} - ASSET CONTROL SCHEDULE`, startX, y + 6, { width: tableW, align: 'center' });
  y += 28;

  // Header Matrix (3 rows)
  const mRowH = 16;
  const drawMatrixRow = (l1, v1, l2, v2, spanSecond = false) => {
    const w1 = 105;
    const w2 = spanSecond ? tableW - w1 : 165;
    const w3 = 95;
    const w4 = tableW - w1 - w2 - w3;
    doc.rect(startX, y, w1, mRowH).fillAndStroke('#f1f5f9', '#000000');
    doc.fillColor('#0f172a').font('Helvetica-Bold').fontSize(7).text(l1, startX + 4, y + 4.5, { width: w1 - 8 });
    doc.rect(startX + w1, y, w2, mRowH).fillAndStroke('#ffffff', '#000000');
    doc.fillColor('#1e293b').font('Helvetica').fontSize(7.2).text(String(v1 || '-').toUpperCase(), startX + w1 + 4, y + 4.5, { width: w2 - 8 });
    if (!spanSecond) {
      doc.rect(startX + w1 + w2, y, w3, mRowH).fillAndStroke('#f1f5f9', '#000000');
      doc.fillColor('#0f172a').font('Helvetica-Bold').fontSize(7).text(l2, startX + w1 + w2 + 4, y + 4.5, { width: w3 - 8 });
      doc.rect(startX + w1 + w2 + w3, y, w4, mRowH).fillAndStroke('#ffffff', '#000000');
      doc.fillColor('#1e293b').font('Helvetica').fontSize(7.2).text(String(v2 || '-').toUpperCase(), startX + w1 + w2 + w3 + 4, y + 4.5, { width: w4 - 8 });
    }
    y += mRowH;
  };
  drawMatrixRow('PREPARED BY / CLIENT:', preparedBy, 'DATE OF VISIT:', visitDateStr);
  drawMatrixRow('REF NO:', refNo, 'SUBJECT:', subjectStr);
  drawMatrixRow('TECHNICIAN:', techName, '', '', true);
  y += 8;

  // Units Table
  y = drawUnitsHeader(y);
  const pageBottomLimit = 776;

  units.forEach((unit, idx) => {
    const vals = [
      String(idx + 1),
      safeString(unit?.itemType, '-').toUpperCase(),
      safeString(unit?.brand, '-').toUpperCase(),
      safeString(unit?.modelNo, '-').toUpperCase(),
      safeString(unit?.serialNo, '-').toUpperCase(),
      safeString(unit?.dateOfVisit || unit?.dateOfPurchase, '-'),
      safeString(unit?.location, '-').toUpperCase(),
      safeString(unit?.repairHistory, 'N/A').toUpperCase(),
      unit?.deepCleaning ? 'YES' : '-',
      unit?.softCleaning ? 'YES' : '-',
      unit?.correctiveMaintenance ? 'YES' : '-',
      unit?.reactiveMaintenance ? 'YES' : '-',
      safeString(unit?.cleaningHistory, '-').toUpperCase(),
    ];

    doc.font('Helvetica').fontSize(6.2);
    let maxH = 14;
    vals.forEach((txt, ci) => {
      const h = doc.heightOfString(txt, { width: cols[ci].w - 4 }) + 6;
      if (h > maxH) maxH = h;
    });
    const rowH = Math.min(Math.max(maxH, 14), 60);

    if (y + rowH > pageBottomLimit) {
      drawCompanyFooter(doc, companyInfo);
      doc.addPage({ size: 'A4', margins: { top: 24, bottom: 24, left: 28, right: 28 } });
      y = 30;
      y = drawUnitsHeader(y);
    }

    const rowBg = idx % 2 === 0 ? '#ffffff' : '#f8fafc';
    doc.rect(startX, y, tableW, rowH).fillAndStroke(rowBg, '#000000');
    let cx = startX;
    vals.forEach((txt, ci) => {
      doc.rect(cx, y, cols[ci].w, rowH).stroke('#000000');
      let color = '#1e293b';
      let fontName = ci === 0 ? 'Helvetica-Bold' : 'Helvetica';
      if (ci === 8 && unit?.deepCleaning) { color = '#166534'; fontName = 'Helvetica-Bold'; }
      else if (ci === 9 && unit?.softCleaning) { color = '#1e40af'; fontName = 'Helvetica-Bold'; }
      else if (ci === 10 && unit?.correctiveMaintenance) { color = '#b45309'; fontName = 'Helvetica-Bold'; }
      else if (ci === 11 && unit?.reactiveMaintenance) { color = '#b91c1c'; fontName = 'Helvetica-Bold'; }
      else if (ci >= 8 && ci <= 11) { color = '#94a3b8'; }
      doc.fillColor(color).font(fontName).fontSize(6.2)
        .text(txt, cx + 2, y + 3, { width: cols[ci].w - 4, align: cols[ci].align });
      cx += cols[ci].w;
    });
    y += rowH;
  });

  // Summary Row
  const sumH = 20;
  if (y + sumH > pageBottomLimit) {
    drawCompanyFooter(doc, companyInfo);
    doc.addPage({ size: 'A4', margins: { top: 24, bottom: 24, left: 28, right: 28 } });
    y = 30;
  }
  const leftSpanW = cols.slice(0, 8).reduce((s, c) => s + c.w, 0);
  doc.rect(startX, y, tableW, sumH).fillAndStroke('#f1f5f9', '#000000');
  doc.rect(startX, y, leftSpanW, sumH).stroke('#000000');
  doc.fillColor('#0f172a').font('Helvetica-Bold').fontSize(7)
    .text(`TOTAL UNITS AUDITED: ${units.length}`, startX + 4, y + 6, { width: leftSpanW - 10, align: 'right' });

  const sumCounts = [
    { val: String(deepCount), color: '#166534', w: cols[8].w },
    { val: String(softCount), color: '#1e40af', w: cols[9].w },
    { val: String(corrCount), color: '#b45309', w: cols[10].w },
    { val: String(reactCount), color: '#b91c1c', w: cols[11].w },
  ];
  let sx = startX + leftSpanW;
  for (const sc of sumCounts) {
    doc.rect(sx, y, sc.w, sumH).stroke('#000000');
    doc.fillColor(sc.color).font('Helvetica-Bold').fontSize(7).text(sc.val, sx + 1, y + 6, { width: sc.w - 2, align: 'center' });
    sx += sc.w;
  }
  doc.rect(sx, y, cols[12].w, sumH).stroke('#000000');
  doc.fillColor('#0f172a').font('Helvetica-Bold').fontSize(6)
    .text(`DEEP: ${deepCount} | SOFT: ${softCount} | CORR: ${corrCount} | REACT: ${reactCount}`, sx + 3, y + 4, { width: cols[12].w - 6 });
  y += sumH + 10;

  // Optional Notes
  const notesText = safeString(report.notes, '');
  if (notesText) {
    doc.font('Helvetica').fontSize(7.2);
    const notesH = Math.max(24, doc.heightOfString(notesText, { width: tableW - 12 }) + 12);
    if (y + 16 + notesH > pageBottomLimit) {
      drawCompanyFooter(doc, companyInfo);
      doc.addPage({ size: 'A4', margins: { top: 24, bottom: 24, left: 28, right: 28 } });
      y = 30;
    }
    doc.rect(startX, y, tableW, 15).fillAndStroke('#f1f5f9', '#000000');
    doc.fillColor('#0f172a').font('Helvetica-Bold').fontSize(7).text('GENERAL NOTES & OBSERVATIONS', startX + 6, y + 4);
    y += 15;
    doc.rect(startX, y, tableW, notesH).fillAndStroke('#ffffff', '#000000');
    doc.fillColor('#1e293b').font('Helvetica').fontSize(7.2).text(notesText, startX + 6, y + 5, { width: tableW - 12 });
    y += notesH + 10;
  }

  // 3-Column Signatures
  const sigBlockH = 56;
  if (y + sigBlockH > pageBottomLimit) {
    drawCompanyFooter(doc, companyInfo);
    doc.addPage({ size: 'A4', margins: { top: 24, bottom: 24, left: 28, right: 28 } });
    y = 40;
  }
  const colW3 = Math.floor(tableW / 3);
  const sigCols = [
    { title: 'PREPARED BY:', sub: safeString(report.preparedBy, 'GLOBAL GATE ADMIN').toUpperCase() },
    { title: 'TECHNICIAN SIGNATURE:', sub: safeString(techName, 'LEAD TECHNICIAN').toUpperCase() },
    { title: 'CLIENT REPRESENTATIVE & STAMP:', sub: safeString(custName, 'AUTHORIZED SIGNATORY').toUpperCase() },
  ];
  sigCols.forEach((sc, i) => {
    const bx = startX + i * colW3;
    doc.moveTo(bx + 12, y + 26).lineTo(bx + colW3 - 12, y + 26).strokeColor('#000000').lineWidth(0.8).stroke();
    doc.fillColor('#0f172a').font('Helvetica-Bold').fontSize(7.2)
      .text(sc.title, bx + 4, y + 30, { width: colW3 - 8, align: 'center' });
    doc.fillColor('#334155').font('Helvetica').fontSize(7)
      .text(sc.sub, bx + 4, y + 41, { width: colW3 - 8, align: 'center' });
  });

  drawCompanyFooter(doc, companyInfo);
}

/**
 * Draws uploaded image attachments (PNG/JPG) onto dedicated A4 pages inside the PDFKit document.
 */
function drawImageAttachments(doc, attachments, docNum, companyInfo) {
  if (!Array.isArray(attachments) || attachments.length === 0) return;
  for (const att of attachments) {
    const ct = String(att?.contentType || '').toLowerCase();
    if (!ct.startsWith('image/') || (!ct.includes('png') && !ct.includes('jpeg') && !ct.includes('jpg'))) {
      continue;
    }
    const rawBuf = att?.data
      ? (Buffer.isBuffer(att.data) ? att.data : (att.data.buffer ? Buffer.from(att.data.buffer) : Buffer.from(att.data)))
      : null;
    if (!rawBuf || rawBuf.length === 0) continue;

    try {
      doc.addPage({ size: 'A4', margins: { top: 24, bottom: 24, left: 32, right: 32 } });
      doc.fillColor('#093170').fontSize(9).font('Helvetica-Bold')
        .text(`${docNum} — ATTACHMENT: ${safeString(att.fileName, 'RECEIPT IMAGE').toUpperCase()}`, 32, 24, { width: 533 });
      doc.rect(32, 38, 533, 0.8).fill('#cbd5e1');
      doc.image(rawBuf, 32, 48, { fit: [531, 730], align: 'center', valign: 'center' });
      drawCompanyFooter(doc, companyInfo);
    } catch (imgErr) {
      console.warn(`[PDF Attachments] Skipped unreadable image "${att.fileName}":`, imgErr.message);
    }
  }
}

/**
 * Merges uploaded PDF attachments (application/pdf) onto the generated PDF buffer using pdf-lib.
 */
async function mergePdfAttachments(basePdfBuffer, attachments) {
  if (!PdfLibDocument || !Array.isArray(attachments) || attachments.length === 0) {
    return basePdfBuffer;
  }
  const pdfAttachments = attachments.filter(
    (att) => String(att?.contentType || '').toLowerCase().includes('pdf') && att?.data
  );
  if (pdfAttachments.length === 0) return basePdfBuffer;

  try {
    const mergedPdf = await PdfLibDocument.load(basePdfBuffer);
    for (const att of pdfAttachments) {
      try {
        const rawBuf = Buffer.isBuffer(att.data)
          ? att.data
          : (att.data.buffer ? Buffer.from(att.data.buffer) : Buffer.from(att.data));
        const attDoc = await PdfLibDocument.load(rawBuf, { ignoreEncryption: true });
        const copiedPages = await mergedPdf.copyPages(attDoc, attDoc.getPageIndices());
        copiedPages.forEach((p) => mergedPdf.addPage(p));
      } catch (attErr) {
        console.warn(`[PDF Attachments] Skipped unreadable PDF "${att.fileName}":`, attErr.message);
      }
    }
    const finalBytes = await mergedPdf.save();
    return Buffer.from(finalBytes);
  } catch (err) {
    console.warn('[PDF Attachments] Merge warning:', err.message);
    return basePdfBuffer;
  }
}

/**
 * Shared Invoice & Quotation PDF renderer (Single Source of Truth for Download PDF & WhatsApp PDF).
 */
async function generateInvoiceOrQuotationPdfBuffer(record, docType = 'invoice') {
  const isQuote = String(docType || '').toLowerCase() === 'quotation';
  const companyInfo = resolveCompanyHeaderInfo(record);
  const m = buildDocumentPdfModel(record, docType);

  const baseBuffer = await new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({
        size: 'A4',
        margins: { top: 24, bottom: 24, left: 32, right: 32 },
      });

      const buffers = [];
      doc.on('data', (chunk) => buffers.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(buffers)));
      doc.on('error', (err) => reject(err));

      const {
        docNum,
        docDate,
        dueDate,
        custName,
        custAddress,
        custCity,
        subject,
        defect,
        action,
        topNote,
        showDiscount,
        subTotal,
        tax,
        hasTva,
        shipping,
        adjustmentNumber,
        adjustmentLabel,
        totalInvoice,
        paid,
        balanceDue,
        totalWords,
        footerNote,
        terms,
        currency,
      } = m;

      // ── 1. HEADER & TITLE ──
      const metaY = drawCompanyHeader(doc, isQuote ? 'QUOTATION' : 'INVOICE', companyInfo) + 4;

      // ── 2. BILL TO & METADATA (Dynamic multi-line heights — zero overlap!) ──
      doc.fillColor('#64748b').fontSize(7.2).font('Helvetica-Bold')
        .text(isQuote ? 'QUOTATION FOR' : 'BILL TO', 32, metaY);
      doc.fillColor('#0f172a').fontSize(9.2).font('Helvetica-Bold')
        .text(custName, 32, metaY + 10, { width: 275 });
      const custNameBottom = doc.y;
      doc.fillColor('#475569').fontSize(7.8).font('Helvetica')
        .text(custAddress, 32, custNameBottom + 2, { width: 275 });
      const custAddrBottom = doc.y;

      const rLabelX = 325;
      const rValX = 395;
      const rValW = 170;
      let rCurY = metaY;

      const drawMetaRow = (label, val) => {
        if (!val) return;
        const valStr = String(val);
        doc.fillColor('#475569').fontSize(7.2).font('Helvetica-Bold').text(label, rLabelX, rCurY, { width: 66 });
        doc.fillColor('#0f172a').fontSize(7.2).font('Helvetica').text(valStr, rValX, rCurY, { width: rValW });
        const valH = doc.heightOfString(valStr, { width: rValW });
        rCurY += Math.max(11.5, valH + 3);
      };

      drawMetaRow(isQuote ? 'QUOTATION #' : 'INVOICE #', docNum);
      drawMetaRow('DATE', docDate);
      if (!isQuote && dueDate) drawMetaRow('DUE DATE', dueDate);
      if (subject) drawMetaRow('SUBJECT', subject);
      if (defect) drawMetaRow('DEFECT', defect);

      let currentY = Math.max(custAddrBottom + 8, rCurY + 6);

      // ── 3. ACTION / NOTE ──
      if (action) {
        doc.fontSize(7.2).font('Helvetica');
        const actH = Math.max(16, doc.heightOfString(action, { width: 470 }) + 7);
        doc.rect(32, currentY, 533, actH).fillAndStroke('#f8fafc', '#e2e8f0');
        doc.fillColor('#093170').fontSize(7.2).font('Helvetica-Bold').text('ACTION', 38, currentY + 4);
        doc.fillColor('#1e293b').fontSize(7.2).font('Helvetica').text(action, 85, currentY + 4, { width: 470 });
        currentY += actH + 4;
      }
      if (topNote) {
        doc.fontSize(7.2).font('Helvetica');
        const noteH = Math.max(16, doc.heightOfString(topNote, { width: 470 }) + 7);
        doc.rect(32, currentY, 533, noteH).fillAndStroke('#f8fafc', '#e2e8f0');
        doc.fillColor('#093170').fontSize(7.2).font('Helvetica-Bold').text('NOTE', 38, currentY + 4);
        doc.fillColor('#1e293b').fontSize(7.2).font('Helvetica').text(topNote, 85, currentY + 4, { width: 470 });
        currentY += noteH + 4;
      }

      // ── 4. ITEMS TABLE ──
      const cols = showDiscount
        ? { idx: [34, 20], item: [56, 134], desc: [193, 132], qty: [328, 52], rate: [383, 54], disc: [440, 46], total: [489, 72] }
        : { idx: [34, 20], item: [56, 148], desc: [207, 162], qty: [372, 56], rate: [431, 58], disc: null, total: [492, 69] };

      const drawTableHeader = (topY) => {
        doc.rect(32, topY, 533, 17).fillAndStroke('#e8f7fe', '#b9e6fe');
        doc.fillColor('#093170').fontSize(7.2).font('Helvetica-Bold');
        doc.text('#', cols.idx[0], topY + 5, { width: cols.idx[1], align: 'center', lineBreak: false });
        doc.text('ITEM', cols.item[0], topY + 5, { width: cols.item[1], lineBreak: false });
        doc.text('DESCRIPTION', cols.desc[0], topY + 5, { width: cols.desc[1], lineBreak: false });
        doc.text('QTY', cols.qty[0], topY + 5, { width: cols.qty[1], align: 'right', lineBreak: false });
        doc.text('RATE', cols.rate[0], topY + 5, { width: cols.rate[1], align: 'right', lineBreak: false });
        if (showDiscount && cols.disc) {
          doc.text('DISCOUNT', cols.disc[0], topY + 5, { width: cols.disc[1], align: 'right', lineBreak: false });
        }
        doc.text('TOTAL', cols.total[0], topY + 5, { width: cols.total[1], align: 'right', lineBreak: false });
      };

      drawTableHeader(currentY);
      currentY += 17;

      const items = m.items.length > 0 ? m.items : [
        {
          isSectionHeader: false,
          isLaborFees: false,
          displayName: (subject || 'PROFESSIONAL SERVICES / SUPPLY OF GOODS').toUpperCase(),
          displayDesc: '',
          qty: 1,
          unit: '',
          qtyLabel: '1',
          rate: totalInvoice,
          discount: 0,
          discountLabel: '%0',
          lineTotal: totalInvoice,
        },
      ];

      items.forEach((it, idx) => {
        doc.fontSize(7.2).font(it.isSectionHeader ? 'Helvetica-Bold' : 'Helvetica');
        let rowH;
        if (it.isSectionHeader) {
          const titleH = doc.heightOfString(it.sectionTitle, { width: 505 });
          rowH = Math.max(17, titleH + 7);
        } else {
          const nameH = doc.heightOfString(it.displayName, { width: cols.item[1] });
          const descH = it.displayDesc ? doc.heightOfString(it.displayDesc, { width: cols.desc[1] }) : 0;
          rowH = Math.max(17, Math.max(nameH, descH) + 7);
        }

        if (currentY + rowH > 770) {
          drawCompanyFooter(doc, companyInfo);
          doc.addPage({ size: 'A4', margins: { top: 24, bottom: 24, left: 32, right: 32 } });
          drawTableHeader(28);
          currentY = 45;
        }

        if (it.isSectionHeader) {
          // Rule 222: Full-width merged section header row (e.g. SERVICE SCOPE OF WORK) with NO 0 / $0.00 / %0
          doc.rect(32, currentY, 533, rowH).fillAndStroke('#f1f5f9', '#cbd5e1');
          doc.fillColor('#0f172a').fontSize(7.2).font('Helvetica-Bold');
          doc.text(String(idx + 1), cols.idx[0], currentY + 4.5, { width: cols.idx[1], align: 'center', lineBreak: false });
          doc.text(it.sectionTitle, cols.item[0], currentY + 4.5, { width: 505, align: 'center' });
          currentY += rowH;
          return;
        }

        const isEven = idx % 2 === 0;
        doc.rect(32, currentY, 533, rowH).fillAndStroke(isEven ? '#ffffff' : '#fcfdfe', '#e2e8f0');

        doc.fillColor('#334155').fontSize(7.2).font('Helvetica');
        doc.text(String(idx + 1), cols.idx[0], currentY + 4.5, { width: cols.idx[1], align: 'center', lineBreak: false });
        if (it.isLaborFees) {
          doc.text('LABOR FEES', cols.item[0], currentY + 4.5, { width: cols.qty[0] - cols.item[0] - 6 });
          doc.text(it.qtyLabel, cols.qty[0], currentY + 4.5, { width: cols.qty[1], align: 'right', lineBreak: false });
          doc.text(formatCurrency(it.rate, currency, companyInfo.currencyConfig), cols.rate[0], currentY + 4.5, { width: cols.rate[1], align: 'right', lineBreak: false });
          if (showDiscount && cols.disc) {
            doc.text(it.discountLabel, cols.disc[0], currentY + 4.5, { width: cols.disc[1], align: 'right', lineBreak: false });
          }
        } else {
          doc.text(it.displayName, cols.item[0], currentY + 4.5, { width: cols.item[1] });
          if (it.displayDesc) {
            doc.text(it.displayDesc, cols.desc[0], currentY + 4.5, { width: cols.desc[1] });
          }
          doc.text(it.qtyLabel, cols.qty[0], currentY + 4.5, { width: cols.qty[1], align: 'right', lineBreak: false });
          doc.text(formatCurrency(it.rate, currency, companyInfo.currencyConfig), cols.rate[0], currentY + 4.5, { width: cols.rate[1], align: 'right', lineBreak: false });
          if (showDiscount && cols.disc) {
            doc.text(it.discountLabel, cols.disc[0], currentY + 4.5, { width: cols.disc[1], align: 'right', lineBreak: false });
          }
        }
        doc.font('Helvetica-Bold').text(formatCurrency(it.lineTotal, currency, companyInfo.currencyConfig), cols.total[0], currentY + 4.5, { width: cols.total[1], align: 'right', lineBreak: false });

        currentY += rowH;
      });

      currentY += 6;

      // ── 5. SUMMARY, TOTALS, BANKING & TERMS (Atomic block height check — zero floating numbers!) ──
      let summaryLinesCount = 3; // SubTotal + Total + BalanceDue
      if (hasTva && tax > 0) summaryLinesCount++;
      if (shipping > 0) summaryLinesCount++;
      if (adjustmentNumber !== 0) summaryLinesCount++;
      if (!isQuote && paid > 0) summaryLinesCount++;

      doc.fontSize(6.5).font('Helvetica');
      const termsH = doc.heightOfString(terms, { width: 525, lineGap: 1 });
      const wordsH = Math.max(15, doc.heightOfString(totalWords, { width: 430 }) + 7);
      const estimatedFooterSectionH = (summaryLinesCount * 13) + 12 + wordsH + 46 + termsH + 22;

      if (currentY + estimatedFooterSectionH > 784) {
        drawCompanyFooter(doc, companyInfo);
        doc.addPage({ size: 'A4', margins: { top: 24, bottom: 24, left: 32, right: 32 } });
        currentY = 28;
      }

      const sumY = currentY;
      doc.fillColor('#475569').fontSize(7.2).font('Helvetica-Bold').text(footerNote, 36, sumY + 3, { width: 260 });

      const sBoxX = 335;
      const sLabelW = 135;
      const sValW = 92;
      let sY = sumY;

      const drawSummaryRow = (label, val, bold = false, color = '#475569') => {
        doc.fillColor(color).fontSize(bold ? 8.2 : 7.5).font(bold ? 'Helvetica-Bold' : 'Helvetica');
        doc.text(label, sBoxX, sY, { width: sLabelW, align: 'right', lineBreak: false });
        doc.text(val, sBoxX + sLabelW, sY, { width: sValW, align: 'right', lineBreak: false });
        sY += 13;
      };

      const taxLabel = companyInfo?.taxConfig?.label || 'TVA';
      const taxRate = Number.isFinite(Number(companyInfo?.taxConfig?.defaultRate)) ? Number(companyInfo.taxConfig.defaultRate) : 16;
      const taxModeLabel = companyInfo?.taxConfig?.defaultMode === 'included' ? 'TAX INCLUDED' : 'TAX EXCLUDED';
      const cCfg = companyInfo.currencyConfig;
      drawSummaryRow(`SUB TOTAL (${taxModeLabel})`, formatCurrency(subTotal, currency, cCfg));
      if (hasTva && tax > 0) drawSummaryRow(`${taxLabel} (${taxRate}%)`, formatCurrency(tax, currency, cCfg));
      if (shipping > 0) drawSummaryRow('SHIPPING', formatCurrency(shipping, currency, cCfg));
      if (adjustmentNumber !== 0) drawSummaryRow(adjustmentLabel, formatCurrency(adjustmentNumber, currency, cCfg));
      drawSummaryRow('TOTAL', formatCurrency(totalInvoice, currency, cCfg), true, '#0f172a');
      if (!isQuote && paid > 0) drawSummaryRow('AMOUNT PAID', formatCurrency(paid, currency, cCfg));

      doc.rect(sBoxX + 15, sY, 212, 0.8).fill('#cbd5e1');
      sY += 4;
      drawSummaryRow('BALANCE DUE', formatCurrency(balanceDue, currency, cCfg), true, '#093170');

      currentY = Math.max(sY + 3, sumY + 36);
      doc.rect(32, currentY, 533, wordsH).fillAndStroke('#f8fafc', '#e2e8f0');
      doc.fillColor('#093170').fontSize(7.2).font('Helvetica-Bold').text('TOTAL IN WORDS:', 38, currentY + 4, { lineBreak: false });
      doc.fillColor('#1e293b').fontSize(7.2).font('Helvetica-Bold').text(totalWords, 122, currentY + 4, { width: 435 });
      currentY += wordsH + 7;

      // ── 6. BANKING & TERMS ──
      currentY = drawBankDetailsBlock(doc, currentY, companyInfo);
      doc.fillColor('#093170').fontSize(7.2).font('Helvetica-Bold').text('TERMS & CONDITIONS', 32, currentY);
      doc.fillColor('#64748b').fontSize(6.4).font('Helvetica').text(terms, 32, currentY + 9, { width: 533, lineGap: 0.8 });

      // ── 7. FOOTER ──
      drawCompanyFooter(doc, companyInfo);

      // ── 8. OPTIONAL COVER LETTER / MAINTENANCE REPORT PAGE ──
      drawCoverLetterPage(doc, {
        record,
        companyInfo,
        docType,
        docNum,
        docDate,
        custName,
        custAddress,
        custCity,
        subject,
      });

      // ── 8b. OPTIONAL ASSET CONTROL SCHEDULE PAGES (Rule 252) ──
      drawAssetControlSchedulePages(doc, {
        record,
        companyInfo,
        docNum,
        docDate,
        custName,
      });

      // ── 9. UPLOADED IMAGE ATTACHMENTS (Receipts / Photos) ──
      drawImageAttachments(doc, record?._attachments, docNum, companyInfo);

      doc.end();
    } catch (err) {
      reject(err);
    }
  });

  // ── 10. MERGE UPLOADED PDF ATTACHMENTS ──
  return mergePdfAttachments(baseBuffer, record?._attachments);
}

function generateInvoicePdfBuffer(invoice) {
  return generateInvoiceOrQuotationPdfBuffer(invoice, 'invoice');
}

function generateQuotationPdfBuffer(estimate) {
  return generateInvoiceOrQuotationPdfBuffer(estimate, 'quotation');
}

/**
 * Generates an official Global Gate S.A.R.L Payment PDF buffer (Single Source of Truth for Download & WhatsApp).
 */
async function generatePaymentPdfBuffer(payment) {
  const companyInfo = resolveCompanyHeaderInfo(payment);
  const payNum = typeof payment.paymentNumber === 'number'
    ? `PAY-${String(payment.paymentNumber).padStart(6, '0')}`
    : safeString(payment.paymentNumber, 'PAY-000000');

  const baseBuffer = await new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({
        size: 'A4',
        margins: { top: 24, bottom: 24, left: 32, right: 32 },
      });
      const buffers = [];
      doc.on('data', (chunk) => buffers.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(buffers)));
      doc.on('error', (err) => reject(err));

      const payDate = formatDate(payment.paymentDate || new Date());
      const { custName, custAddress } = resolveCustomerDisplay(payment.customerName, '');

      const metaY = drawCompanyHeader(doc, 'PAYMENT', companyInfo) + 4;

      doc.fillColor('#64748b').fontSize(7.2).font('Helvetica-BoldOblique').text('PAYMENT FROM', 32, metaY);
      doc.fillColor('#0f172a').fontSize(9.2).font('Helvetica-Bold').text(custName, 32, metaY + 10, { width: 275 });
      let custBottom = doc.y;
      if (custAddress) {
        doc.fillColor('#475569').fontSize(7.8).font('Helvetica').text(custAddress, 32, custBottom + 2, { width: 275 });
        custBottom = doc.y;
      }

      let rCurY = metaY;
      const modeText = safeString(payment.modes || payment.mode || 'CASH').toUpperCase();
      const drawMeta = (label, val, highlight = false) => {
        if (!val) return;
        const valStr = String(val);
        doc.fillColor('#0f172a').fontSize(7.2).font('Helvetica-Bold').text(label, 355, rCurY, { width: 55 });
        if (highlight) {
          const w = Math.min(145, doc.widthOfString(valStr) + 10);
          doc.rect(413, rCurY - 2, w, 11.5).fill('#fef08a');
          doc.fillColor('#0f172a').fontSize(7.2).font('Helvetica-Bold').text(valStr, 416, rCurY, { width: 145 });
        } else {
          doc.fillColor('#0f172a').fontSize(7.2).font('Helvetica').text(valStr, 415, rCurY, { width: 150 });
        }
        const valH = doc.heightOfString(valStr, { width: 150 });
        rCurY += Math.max(12, valH + 3);
      };
      drawMeta('PAY #', payNum);
      drawMeta('DATE', payDate);
      drawMeta('MODE', modeText, true);
      drawMeta('REASON', safeString(payment.reason || 'INVOICE').toUpperCase());
      drawMeta('TYPE', 'PAYMENT');
      drawMeta('STATUS', safeString(payment.status || 'CLEARED').toUpperCase());

      let y = Math.max(custBottom + 10, rCurY + 8);
      if (payment.description) {
        const descText = safeString(payment.description).toUpperCase();
        const descH = Math.max(16, doc.heightOfString(descText, { width: 440 }) + 6);
        doc.fillColor('#0f172a').fontSize(7.2).font('Helvetica-Bold').text('DESCRIPTION', 32, y, { width: 75 });
        doc.fillColor('#334155').font('Helvetica').text(descText, 115, y, { width: 440 });
        y += descH + 4;
      }

      const drawTableHeader = (topY) => {
        doc.rect(32, topY, 533, 17).fillAndStroke('#e8f7fe', '#b9e6fe');
        doc.fillColor('#093170').fontSize(7.2).font('Helvetica-Bold');
        doc.text('#', 36, topY + 5, { width: 18, align: 'center', lineBreak: false });
        doc.text('REFERENCE', 58, topY + 5, { width: 65, lineBreak: false });
        doc.text('DATE', 128, topY + 5, { width: 60, lineBreak: false });
        doc.text('SUBJECT', 194, topY + 5, { width: 200, lineBreak: false });
        doc.text('INVOICE AMOUNT', 398, topY + 5, { width: 80, align: 'right', lineBreak: false });
        doc.text('AMOUNT PAID', 482, topY + 5, { width: 78, align: 'right', lineBreak: false });
      };

      drawTableHeader(y);
      y += 17;

      const refs = Array.isArray(payment.TotalAmount) && payment.TotalAmount.length > 0
        ? payment.TotalAmount
        : (Array.isArray(payment.referenceNumber) ? payment.referenceNumber : []);

      if (refs.length === 0) {
        doc.rect(32, y, 533, 18).strokeColor('#e2e8f0').lineWidth(0.5).stroke();
        doc.fillColor('#0f172a').fontSize(7.2).font('Helvetica').text('1', 36, y + 5, { width: 18, align: 'center', lineBreak: false });
        doc.text('-', 58, y + 5, { width: 65, lineBreak: false });
        doc.text(payDate, 128, y + 5, { width: 60, lineBreak: false });
        doc.text('DIRECT PAYMENT / CREDIT SETTLEMENT', 194, y + 5, { width: 200 });
        doc.text(formatCurrency(payment.amount || payment.PaymentReceived || 0), 398, y + 5, { width: 80, align: 'right', lineBreak: false });
        doc.text(formatCurrency(payment.amount || payment.PaymentReceived || 0), 482, y + 5, { width: 78, align: 'right', lineBreak: false });
        y += 18;
      } else {
        refs.forEach((row, idx) => {
          const refNum = row.Ref ? `INV-${String(row.Ref).padStart(6, '0')}` : (row.invoiceNumber ? `INV-${String(row.invoiceNumber).padStart(6, '0')}` : '-');
          const refDate = row.invoiceDate ? formatDate(row.invoiceDate) : payDate;
          const subj = safeString(row.invoiceSubject || row.subject || '-', '-').toUpperCase();
          const invAmt = formatCurrency(row.totalInvoice || row.total || row.amount || 0);
          const paidAmt = formatCurrency(row.total || row.amountPaid || row.Amount || 0);

          doc.fontSize(7.2).font('Helvetica');
          const subjH = doc.heightOfString(subj, { width: 200 });
          const rowH = Math.max(18, subjH + 8);
          if (y + rowH > 765) {
            drawCompanyFooter(doc, companyInfo);
            doc.addPage({ size: 'A4', margins: { top: 24, bottom: 24, left: 32, right: 32 } });
            drawTableHeader(28);
            y = 45;
          }
          doc.rect(32, y, 533, rowH).strokeColor('#e2e8f0').lineWidth(0.5).stroke();
          doc.fillColor('#0f172a').fontSize(7.2).font('Helvetica');
          doc.text(String(idx + 1), 36, y + 5, { width: 18, align: 'center', lineBreak: false });
          doc.text(refNum, 58, y + 5, { width: 65, lineBreak: false });
          doc.text(refDate, 128, y + 5, { width: 60, lineBreak: false });
          doc.text(subj, 194, y + 5, { width: 200 });
          doc.text(invAmt, 398, y + 5, { width: 80, align: 'right', lineBreak: false });
          doc.text(paidAmt, 482, y + 5, { width: 78, align: 'right', lineBreak: false });
          y += rowH;
        });
      }

      y += 8;
      if (y + 150 > 784) {
        drawCompanyFooter(doc, companyInfo);
        doc.addPage({ size: 'A4', margins: { top: 24, bottom: 24, left: 32, right: 32 } });
        y = 28;
      }

      const amtUsd = Number(payment.amount || payment.PaymentReceived || payment.AmountPaidDollar || 0);
      const amtFc = Number(payment.AmountPaidFC || 0);
      const totalPaidUsd = Number(payment.PaymentReceived || payment.amount || amtUsd);
      const creditVal = Number(payment.remaining || payment.credit || 0);

      const drawSummaryLine = (label, val) => {
        doc.moveTo(310, y + 16).lineTo(565, y + 16).strokeColor('#cbd5e1').lineWidth(0.5).stroke();
        doc.fillColor('#334155').fontSize(7.3).font('Helvetica').text(label, 315, y + 4, { width: 150, align: 'center', lineBreak: false });
        doc.fillColor('#0f172a').font('Helvetica-Bold').text(val, 470, y + 4, { width: 92, align: 'right', lineBreak: false });
        y += 18;
      };
      const pCfg = companyInfo.currencyConfig;
      const payPrimCode = safeString(payment.currencyCode || payment.currency, pCfg.primary.code).toUpperCase();
      const paySecCode = safeString(payment.secondaryCurrencyCode, pCfg.secondary.code).toUpperCase();
      const payPrimSym = pCfg.primary.symbol || '$';
      const paySecSym = pCfg.secondary.symbol || 'FC';
      drawSummaryLine('AMOUNT RECEIVED', formatCurrency(amtUsd, payPrimCode, pCfg));
      if (amtFc > 0 || pCfg.enableDualCurrency) {
        drawSummaryLine(`AMOUNT PAID ${paySecSym}`, formatCurrency(amtFc, paySecCode, pCfg));
      }
      drawSummaryLine(`AMOUNT PAID ${payPrimSym}`, formatCurrency(amtUsd, payPrimCode, pCfg));
      drawSummaryLine(`TOTAL PAID ${payPrimCode}`, formatCurrency(totalPaidUsd, payPrimCode, pCfg));
      drawSummaryLine('CREDIT', formatCurrency(creditVal, payPrimCode, pCfg));

      y += 10;
      drawBankDetailsBlock(doc, y, companyInfo);
      drawCompanyFooter(doc, companyInfo);

      // Append uploaded payment receipt images
      drawImageAttachments(doc, payment?._attachments, payNum, companyInfo);

      doc.end();
    } catch (err) {
      reject(err);
    }
  });

  return mergePdfAttachments(baseBuffer, payment?._attachments);
}

module.exports = {
  generateInvoicePdfBuffer,
  generatePaymentPdfBuffer,
  generateQuotationPdfBuffer,
  resolveCustomerDisplay,
  buildDocumentPdfModel,
  resolveCompanyHeaderInfo,
  resolveRegistrationLinesForPdf,
  formatRccmLine,
  formatNatIdLine,
};
