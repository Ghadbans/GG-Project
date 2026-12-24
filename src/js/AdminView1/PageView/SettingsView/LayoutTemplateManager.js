import React, { useState, useEffect } from 'react';
import {
  Tabs,
  Tab,
  Box,
  Typography,
  Switch,
  FormControlLabel,
  Button,
  Divider,
  Chip,
  TextField,
  Grid,
  Paper,
  Alert,
  CircularProgress,
} from '@mui/material';
import RestartAltIcon from '@mui/icons-material/RestartAlt';
import SaveIcon from '@mui/icons-material/Save';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import { toast } from 'react-toastify';
import useLayoutConfig from '../../../hooks/useLayoutConfig';
import useCompanyProfile from '../../../hooks/useCompanyProfile';
import defaultConfig from '../../../config/layout-config.json';
import PrintHeader from '../../../component/PrintHeader';
import PrintFooter from '../../../component/PrintFooter';

const ACCENT_PRESETS = [
  { label: 'Global Gate Navy', color: '#202a5a' },
  { label: 'Indigo Primary', color: '#30368a' },
  { label: 'Corporate Slate', color: '#1e293b' },
  { label: 'Emerald Tech', color: '#0f766e' },
  { label: 'Crimson Executive', color: '#991b1b' },
];

const SLIDERS = [
  {
    key: '--header-logo-width',
    label: 'Header Logo Width',
    unit: 'px',
    min: 80,
    max: 420,
    step: 5,
    description: 'Controls logo width across all document headers.',
  },
  {
    key: '--header-name-font-size',
    label: 'Company Name Font Size',
    unit: 'px',
    min: 8,
    max: 18,
    step: 1,
    description: 'Bold company name size in document headers.',
  },
  {
    key: '--header-details-font-size',
    label: 'Company Details Font Size',
    unit: 'px',
    min: 8,
    max: 15,
    step: 1,
    description: 'RCCM, ID NAT, and address font size.',
  },
  {
    key: '--global-font-size',
    label: 'Document Base Font Size',
    unit: 'px',
    min: 8,
    max: 16,
    step: 1,
    description: 'Base font size for tables and body details.',
  },
  {
    key: '--table-padding',
    label: 'Table Cell Padding',
    unit: 'px',
    min: 2,
    max: 14,
    step: 1,
    description: 'Inner spacing inside line-item tables.',
  },
];

const PREVIEW_MODULES = [
  { id: 'invoice', label: 'Invoice' },
  { id: 'quotation', label: 'Quotation' },
  { id: 'payment', label: 'Payment Slip' },
  { id: 'itemPurchase', label: 'Item Purchase (IP-)' },
  { id: 'supplierReturn', label: 'Supplier Return (R-)' },
  { id: 'deliveryNote', label: 'Delivery Note (DN-)' },
  { id: 'maintenance', label: 'Maintenance (M-)' },
  { id: 'inspection', label: 'Inspection (IR-)' },
  { id: 'tdr', label: 'Tech Daily (TDR-)' },
  { id: 'supplierStatement', label: 'Supplier Statement' },
  { id: 'payroll', label: 'Payroll Slip' },
];

const parsePx = (val, fallback = 0) => {
  const n = parseInt(String(val || '').replace(/[^0-9-]/g, ''), 10);
  return Number.isNaN(n) ? fallback : n;
};

function LiveDocumentPreview({ localConfig, setLocalConfig, setSaved, branchInfo }) {
  const [tabIndex, setTabIndex] = useState(0);
  const [dragState, setDragState] = useState({ dragging: null, startX: 0, startOffset: 0 });

  const globalFontSize = parsePx(localConfig['--global-font-size'], 12);
  const tablePadding = parsePx(localConfig['--table-padding'], 5);
  const accentColor = localConfig['--print-accent-color'] || '#202a5a';
  const paperSize = localConfig.paperSize || 'A4';
  const showBank = localConfig.showBankDetails !== false;
  const showTerms = localConfig.showTermsAndConditions !== false;
  const showStamp = localConfig.showStampSignature !== false;
  const showDefect = localConfig.showDefectReference !== false;
  const showTva = localConfig.showTvaLine !== false;

  const handleMouseDown = (e, block) => {
    e.preventDefault();
    const currentOffset = parsePx(
      block === 'client'
        ? localConfig['--client-block-left-offset']
        : localConfig['--metadata-block-right-offset'],
      0
    );
    setDragState({ dragging: block, startX: e.clientX, startOffset: currentOffset });
  };

  const handleMouseMove = (e) => {
    if (!dragState.dragging) return;
    const deltaX = e.clientX - dragState.startX;
    if (dragState.dragging === 'client') {
      setLocalConfig((prev) => ({ ...prev, '--client-block-left-offset': `${dragState.startOffset + deltaX}px` }));
    } else {
      setLocalConfig((prev) => ({ ...prev, '--metadata-block-right-offset': `${dragState.startOffset - deltaX}px` }));
    }
    setSaved(false);
  };

  const handleMouseUp = () => {
    if (dragState.dragging) {
      setDragState({ dragging: null, startX: 0, startOffset: 0 });
    }
  };

  const activeModule = PREVIEW_MODULES[tabIndex]?.id || 'invoice';

  const cellStyle = {
    padding: `${tablePadding}px`,
    border: '1px solid #cbd5e1',
    fontSize: `${globalFontSize}px`,
  };

  const thStyle = {
    ...cellStyle,
    backgroundColor: `${accentColor}15`,
    color: accentColor,
    fontWeight: 700,
  };

  const renderBanner = (title, code, date = '24/12/2026') => (
    <div
      style={{
        backgroundColor: accentColor,
        color: '#ffffff',
        padding: '6px 12px',
        borderRadius: '4px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        margin: '8px 0 10px',
      }}
    >
      <span style={{ fontWeight: 800, fontSize: `${Math.max(globalFontSize + 1, 12)}px`, letterSpacing: '0.4px' }}>
        {title}
      </span>
      <span style={{ fontWeight: 600, fontSize: `${Math.max(globalFontSize - 1, 10)}px` }}>
        {code} &nbsp;|&nbsp; {date}
      </span>
    </div>
  );

  const renderDraggableHeaderMeta = (leftLabel, leftTitle, rows) => (
    <section
      style={{
        width: '100%',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: '10px',
        fontSize: `${globalFontSize}px`,
      }}
    >
      <address
        onMouseDown={(e) => handleMouseDown(e, 'client')}
        title="Drag horizontally to adjust client block offset"
        style={{
          marginLeft: localConfig['--client-block-left-offset'] || '0px',
          lineHeight: 1.35,
          minWidth: '180px',
          cursor: 'ew-resize',
          fontStyle: 'normal',
        }}
      >
        <div style={{ fontSize: '10px', color: '#64748b', textTransform: 'uppercase' }}>{leftLabel}</div>
        <div style={{ fontWeight: 700, fontSize: `${globalFontSize + 2}px` }}>{leftTitle}</div>
        <div style={{ fontSize: `${Math.max(globalFontSize - 1, 9)}px`, color: '#475569' }}>
          SALONGO AV., KOLWEZI, DRC
        </div>
      </address>
      <div
        onMouseDown={(e) => handleMouseDown(e, 'metadata')}
        title="Drag horizontally to adjust metadata block offset"
        style={{
          marginLeft: 'auto',
          marginRight: localConfig['--metadata-block-right-offset'] || '0px',
          cursor: 'ew-resize',
        }}
      >
        <div style={{ display: 'grid', gridTemplateColumns: 'auto 1fr', columnGap: '16px', rowGap: '3px' }}>
          {rows.map(([k, v]) => (
            <React.Fragment key={k}>
              <div style={{ fontWeight: 700, color: accentColor }}>{k}</div>
              <div>{v}</div>
            </React.Fragment>
          ))}
        </div>
      </div>
    </section>
  );

  const renderBankAndTerms = () => (
    <div style={{ marginTop: '10px', fontSize: `${Math.max(globalFontSize - 1, 9.5)}px` }}>
      {showBank && (
        <div style={{ backgroundColor: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 4, padding: '6px 10px', marginBottom: '6px' }}>
          <strong style={{ color: accentColor }}>Bank Details:</strong>{' '}
          {branchInfo.bankName || 'SOFIBANQUE SA'} | Entitled: {branchInfo.entitled || branchInfo.companyName} | Acct: {branchInfo.bankAccount || '00023233330214247020073'} | SWIFT: {branchInfo.codeSwift || 'SFBXCDKIXXX'}
        </div>
      )}
      {showTerms && (
        <div style={{ color: '#475569', fontSize: `${Math.max(globalFontSize - 2, 8.5)}px`, lineHeight: 1.35 }}>
          <strong style={{ color: accentColor }}>Terms &amp; Conditions:</strong>{' '}
          {(branchInfo.termsCondition || 'Materials sold are neither taken back nor exchanged.').slice(0, 180)}
        </div>
      )}
    </div>
  );

  const renderStampBlock = (leftTitle = 'Prepared By (Global Gate)', rightTitle = 'Authorized / Client Signature') => {
    if (!showStamp) return null;
    return (
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '24px',
          marginTop: '14px',
          paddingTop: '8px',
          borderTop: '1px dashed #cbd5e1',
          fontSize: `${Math.max(globalFontSize - 1, 9.5)}px`,
        }}
      >
        <div>
          <div style={{ fontWeight: 700, color: accentColor, marginBottom: '18px' }}>{leftTitle}</div>
          <div style={{ borderBottom: '1px solid #94a3b8', width: '80%' }} />
        </div>
        <div>
          <div style={{ fontWeight: 700, color: accentColor, marginBottom: '18px' }}>{rightTitle}</div>
          <div style={{ borderBottom: '1px solid #94a3b8', width: '80%' }} />
        </div>
      </div>
    );
  };

  const renderCommercialLines = (docType) => (
    <>
      <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '6px' }}>
        <thead>
          <tr>
            <th style={{ ...thStyle, textAlign: 'left' }}>Description</th>
            <th style={{ ...thStyle, textAlign: 'center', width: '14%' }}>Qty</th>
            <th style={{ ...thStyle, textAlign: 'right', width: '18%' }}>Rate</th>
            <th style={{ ...thStyle, textAlign: 'right', width: '20%' }}>Total</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td style={cellStyle}>Industrial Breaker 3P 100A + Installation</td>
            <td style={{ ...cellStyle, textAlign: 'center' }}>2 PCS</td>
            <td style={{ ...cellStyle, textAlign: 'right' }}>$250.00</td>
            <td style={{ ...cellStyle, textAlign: 'right' }}>$500.00</td>
          </tr>
        </tbody>
      </table>
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '8px', fontSize: `${globalFontSize}px` }}>
        <div style={{ minWidth: '210px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', padding: '2px 0' }}>
            <span>Sub Total</span>
            <strong>$500.00</strong>
          </div>
          {showTva && (
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '2px 0', color: '#475569' }}>
              <span>TVA (16%)</span>
              <span>$80.00</span>
            </div>
          )}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              padding: '4px 6px',
              marginTop: '3px',
              backgroundColor: accentColor,
              color: '#fff',
              borderRadius: '3px',
              fontWeight: 700,
            }}
          >
            <span>{docType === 'quotation' ? 'Quotation Total' : 'Total Due'}</span>
            <span>{showTva ? '$580.00' : '$500.00'}</span>
          </div>
        </div>
      </div>
    </>
  );

  const renderModuleBody = () => {
    switch (activeModule) {
      case 'invoice':
        return (
          <>
            {renderBanner('COMMERCIAL INVOICE', 'INV-002610')}
            {renderDraggableHeaderMeta('Bill To', 'KAMOA COPPER SA', [
              ['Invoice #', 'INV-002610'],
              ['Date', '24/12/2026'],
              ...(showDefect ? [['Defect / Ref', 'ELECTRICAL INSTALLATION']] : []),
            ])}
            {renderCommercialLines('invoice')}
            {renderBankAndTerms()}
            {renderStampBlock('Authorized Signature (Global Gate)', 'Client Stamp & Signature')}
          </>
        );
      case 'quotation':
        return (
          <>
            {renderBanner('QUOTATION / DEVIS', 'Q-001820')}
            {renderDraggableHeaderMeta('Quotation For', 'ACME MINING CORP', [
              ['Quotation #', 'Q-001820'],
              ['Valid Until', '07/01/2027'],
              ...(showDefect ? [['Reference', 'SITE GENERATOR OVERHAUL']] : []),
            ])}
            {renderCommercialLines('quotation')}
            {renderBankAndTerms()}
            {renderStampBlock('Prepared By (Sales)', 'Client Approval')}
          </>
        );
      case 'payment':
        return (
          <>
            {renderBanner('PAYMENT RECEIPT', 'PAY-001245')}
            {renderDraggableHeaderMeta('Received From', 'KAMOA COPPER SA', [
              ['Receipt #', 'PAY-001245'],
              ['Date', '24/12/2026'],
              ['Mode', 'BANK TRANSFER'],
            ])}
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr>
                  <th style={{ ...thStyle, textAlign: 'left' }}>Invoice #</th>
                  <th style={{ ...thStyle, textAlign: 'center' }}>Date</th>
                  <th style={{ ...thStyle, textAlign: 'right' }}>Amount Paid</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td style={cellStyle}>INV-002610</td>
                  <td style={{ ...cellStyle, textAlign: 'center' }}>24/12/2026</td>
                  <td style={{ ...cellStyle, textAlign: 'right', fontWeight: 700 }}>$580.00</td>
                </tr>
              </tbody>
            </table>
            {renderStampBlock('Cashier / Accounts', 'Customer Signature')}
          </>
        );
      case 'itemPurchase':
        return (
          <>
            {renderBanner('ITEM PURCHASE VOUCHER', 'IP-003912')}
            {renderDraggableHeaderMeta('Supplier', 'ELECTRICITY WORLD SARL', [
              ['Purchase #', 'IP-003912'],
              ['Date', '24/12/2026'],
              ...(showDefect ? [['Reason', 'Warehouse Stock']] : []),
            ])}
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr>
                  <th style={{ ...thStyle, textAlign: 'left' }}>Item</th>
                  <th style={{ ...thStyle, textAlign: 'center' }}>Qty</th>
                  <th style={{ ...thStyle, textAlign: 'right' }}>Unit Cost</th>
                  <th style={{ ...thStyle, textAlign: 'right' }}>Total</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td style={cellStyle}>Cable 4x16mm² Armored</td>
                  <td style={{ ...cellStyle, textAlign: 'center' }}>100 M</td>
                  <td style={{ ...cellStyle, textAlign: 'right' }}>$12.00</td>
                  <td style={{ ...cellStyle, textAlign: 'right' }}>$1,200.00</td>
                </tr>
              </tbody>
            </table>
            {renderStampBlock('Prepared By (Global Gate)', 'Acknowledged By (Supplier)')}
          </>
        );
      case 'supplierReturn':
        return (
          <>
            {renderBanner('SUPPLIER RETURN NOTE', 'R-000758')}
            {renderDraggableHeaderMeta('Returned To Supplier', 'ELECTRICITY WORLD SARL', [
              ['Return #', 'R-000758'],
              ['Linked IP', 'IP-003912'],
              ['Reason', 'Supplier Return'],
            ])}
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr>
                  <th style={{ ...thStyle, textAlign: 'left' }}>Returned Item</th>
                  <th style={{ ...thStyle, textAlign: 'center' }}>Qty</th>
                  <th style={{ ...thStyle, textAlign: 'right' }}>Credit Deducted</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td style={cellStyle}>Cable 4x16mm² Armored (Damaged Reel)</td>
                  <td style={{ ...cellStyle, textAlign: 'center' }}>-10 M</td>
                  <td style={{ ...cellStyle, textAlign: 'right', color: '#dc2626', fontWeight: 700 }}>-$120.00</td>
                </tr>
              </tbody>
            </table>
            {renderStampBlock('Storekeeper (Global Gate)', 'Supplier Representative')}
          </>
        );
      case 'deliveryNote':
        return (
          <>
            {renderBanner('DELIVERY NOTE / BORDEREAU DE LIVRAISON', 'DN-000418')}
            {renderDraggableHeaderMeta('Deliver To', 'KAMOA COPPER SA', [
              ['Delivery #', 'DN-000418'],
              ['Date', '24/12/2026'],
              ...(showDefect ? [['Ref Invoice', 'INV-002610']] : []),
            ])}
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr>
                  <th style={{ ...thStyle, textAlign: 'center', width: '10%' }}>#</th>
                  <th style={{ ...thStyle, textAlign: 'left' }}>Item Description</th>
                  <th style={{ ...thStyle, textAlign: 'center', width: '20%' }}>Delivered Qty</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td style={{ ...cellStyle, textAlign: 'center' }}>1</td>
                  <td style={cellStyle}>Industrial Breaker 3P 100A</td>
                  <td style={{ ...cellStyle, textAlign: 'center', fontWeight: 700 }}>2 PCS</td>
                </tr>
              </tbody>
            </table>
            {renderStampBlock('Dispatched By (Global Gate)', 'Received in Good Condition (Client)')}
          </>
        );
      case 'maintenance':
        return (
          <>
            {renderBanner('MAINTENANCE SERVICE ORDER', 'M-001095')}
            {renderDraggableHeaderMeta('Client / Site', 'TENKE FUNGURUME MINING', [
              ['Order #', 'M-001095'],
              ['Technician', 'J. KABONGO'],
              ...(showDefect ? [['Defect', 'AC Compressor Overheating']] : []),
            ])}
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr>
                  <th style={{ ...thStyle, textAlign: 'left' }}>Part / Service</th>
                  <th style={{ ...thStyle, textAlign: 'center' }}>Qty</th>
                  <th style={{ ...thStyle, textAlign: 'right' }}>Total</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td style={cellStyle}>Refrigerant Gas R410A + Service Labor</td>
                  <td style={{ ...cellStyle, textAlign: 'center' }}>1</td>
                  <td style={{ ...cellStyle, textAlign: 'right' }}>$320.00</td>
                </tr>
              </tbody>
            </table>
            {showTerms && (
              <div style={{ marginTop: 8, fontSize: `${Math.max(globalFontSize - 2, 8.5)}px`, color: '#475569' }}>
                <strong style={{ color: accentColor }}>Warranty / Terms:</strong> {(branchInfo.termsCondition || '').slice(0, 140)}
              </div>
            )}
            {renderStampBlock('Technician Signature', 'Client Sign-Off')}
          </>
        );
      case 'inspection':
        return (
          <>
            {renderBanner('TECHNICAL INSPECTION REPORT', 'IR-000142')}
            {renderDraggableHeaderMeta('Inspected Site', 'PALM CENTER BLD', [
              ['Report #', 'IR-000142'],
              ['Status', 'COMPLETED'],
              ...(showDefect ? [['Equipment', '250kVA Standby Generator']] : []),
            ])}
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr>
                  <th style={{ ...thStyle, textAlign: 'left' }}>Finding / Diagnostic</th>
                  <th style={{ ...thStyle, textAlign: 'center' }}>Severity</th>
                  <th style={{ ...thStyle, textAlign: 'left' }}>Recommendation</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td style={cellStyle}>Low coolant pressure &amp; worn drive belt</td>
                  <td style={{ ...cellStyle, textAlign: 'center', fontWeight: 700, color: '#d97706' }}>HIGH</td>
                  <td style={cellStyle}>Replace belt &amp; pressure-test radiator</td>
                </tr>
              </tbody>
            </table>
            {renderStampBlock('Inspecting Engineer', 'Site Manager Approval')}
          </>
        );
      case 'tdr':
        return (
          <>
            {renderBanner('TECHNICIAN DAILY REPORT', 'TDR-0084')}
            {renderDraggableHeaderMeta('Technician', 'PATRICK MUKENDI', [
              ['Report #', 'TDR-0084'],
              ['Date', '24/12/2026'],
              ['Branch', 'HQ'],
            ])}
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr>
                  <th style={{ ...thStyle, textAlign: 'left' }}>Linked Job</th>
                  <th style={{ ...thStyle, textAlign: 'left' }}>Work Done</th>
                  <th style={{ ...thStyle, textAlign: 'center' }}>Status</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td style={cellStyle}>M-001095 (TFM)</td>
                  <td style={cellStyle}>Completed electrical panel rewiring &amp; insulation test.</td>
                  <td style={{ ...cellStyle, textAlign: 'center', color: '#16a34a', fontWeight: 700 }}>COMPLETED</td>
                </tr>
              </tbody>
            </table>
            {renderStampBlock('Technician Signature', 'Operations Supervisor')}
          </>
        );
      case 'supplierStatement':
        return (
          <>
            {renderBanner('SUPPLIER STATEMENT OF ACCOUNT', 'STMT-2026')}
            {renderDraggableHeaderMeta('Supplier', 'ELECTRICITY WORLD SARL', [
              ['Period', '01/12/2026 - 24/12/2026'],
              ['Currency', 'USD ($)'],
            ])}
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr>
                  <th style={{ ...thStyle, textAlign: 'left' }}>Ref #</th>
                  <th style={{ ...thStyle, textAlign: 'right' }}>Purchased</th>
                  <th style={{ ...thStyle, textAlign: 'right' }}>Paid / Ret</th>
                  <th style={{ ...thStyle, textAlign: 'right' }}>Balance</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td style={cellStyle}>IP-003912</td>
                  <td style={{ ...cellStyle, textAlign: 'right' }}>$1,200.00</td>
                  <td style={{ ...cellStyle, textAlign: 'right' }}>$120.00</td>
                  <td style={{ ...cellStyle, textAlign: 'right', fontWeight: 700 }}>$1,080.00</td>
                </tr>
              </tbody>
            </table>
            {renderStampBlock('Accounts Payable (Global Gate)', 'Supplier Confirmation')}
          </>
        );
      case 'payroll':
        return (
          <>
            {renderBanner('EMPLOYEE SALARY SLIP', 'PR-2026-12')}
            <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '8px' }}>
              <tbody>
                <tr>
                  <td style={{ ...cellStyle, fontWeight: 700, width: '25%' }}>Employee</td>
                  <td style={cellStyle}>PATRICK MUKENDI</td>
                  <td style={{ ...cellStyle, fontWeight: 700, width: '22%' }}>Paid Days</td>
                  <td style={cellStyle}>26 / 26</td>
                </tr>
                <tr>
                  <td style={{ ...cellStyle, fontWeight: 700 }}>Department</td>
                  <td style={cellStyle}>TECHNICIAN</td>
                  <td style={{ ...cellStyle, fontWeight: 700 }}>Net Pay</td>
                  <td style={{ ...cellStyle, fontWeight: 800, color: accentColor }}>$650.00</td>
                </tr>
              </tbody>
            </table>
            {renderStampBlock('HR / Finance', 'Employee Signature')}
          </>
        );
      default:
        return null;
    }
  };

  return (
    <Paper elevation={0} sx={{ border: '1px solid #cbd5e1', borderRadius: 2.5, overflow: 'hidden', bgcolor: '#fff' }} onMouseMove={handleMouseMove} onMouseUp={handleMouseUp} onMouseLeave={handleMouseUp}>
      <Box sx={{ borderBottom: 1, borderColor: 'divider', bgcolor: '#f8fafc', px: 1 }}>
        <Tabs
          value={tabIndex}
          onChange={(e, val) => setTabIndex(val)}
          variant="scrollable"
          scrollButtons="auto"
          sx={{
            minHeight: 42,
            '& .MuiTab-root': { minHeight: 42, fontSize: '0.75rem', fontWeight: 700, textTransform: 'none', px: 1.5 },
            '& .Mui-selected': { color: `${accentColor} !important` },
            '& .MuiTabs-indicator': { backgroundColor: accentColor },
          }}
        >
          {PREVIEW_MODULES.map((m) => (
            <Tab key={m.id} label={m.label} />
          ))}
        </Tabs>
      </Box>

      {/* Paper Canvas Indicator */}
      <Box sx={{ bgcolor: '#eef2f6', p: 2.5, display: 'flex', justifyContent: 'center' }}>
        <Box
          sx={{
            width: '100%',
            maxWidth: paperSize === 'A5' ? '520px' : '720px',
            bgcolor: '#ffffff',
            boxShadow: '0 4px 16px rgba(15, 23, 42, 0.12)',
            borderRadius: '4px',
            p: 2.5,
            color: '#0f172a',
            transition: 'max-width 0.25s ease',
          }}
        >
          <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
            <Chip
              label={`${paperSize} | Margins: ${localConfig.pageMarginTop || '8mm'} ${localConfig.pageMarginRight || '10mm'} ${localConfig.pageMarginBottom || '10mm'} ${localConfig.pageMarginLeft || '10mm'}`}
              size="small"
              sx={{ fontSize: '0.68rem', height: 20, bgcolor: '#f1f5f9', color: '#475569' }}
            />
            <Typography variant="caption" color="text.secondary">
              Live Preview (Real Company Profile)
            </Typography>
          </Box>
          <PrintHeader configOverride={localConfig} />
          {renderModuleBody()}
          <PrintFooter configOverride={localConfig} />
        </Box>
      </Box>
    </Paper>
  );
}

function LayoutTemplateManager() {
  const { config, saving, saveConfigToServer, resetConfig } = useLayoutConfig();
  const { getBranchDetails } = useCompanyProfile();
  const branchInfo = getBranchDetails(localStorage.getItem('selectedBranch') || 'HQ');

  const [localConfig, setLocalConfig] = useState({ ...defaultConfig, ...config });
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setLocalConfig({ ...defaultConfig, ...config });
  }, [config]);

  const updateField = (key, value) => {
    setLocalConfig((prev) => ({ ...prev, [key]: value }));
    setSaved(false);
  };

  const handleSave = async () => {
    const result = await saveConfigToServer(localConfig);
    if (result?.success) {
      setSaved(true);
      toast.success('Layout & Print settings saved to company profile and synced across devices!');
      setTimeout(() => setSaved(false), 3500);
    } else {
      toast.error(result?.error || 'Could not save to server; applied locally.');
    }
  };

  const handleReset = async () => {
    setLocalConfig({ ...defaultConfig });
    const result = await resetConfig(true);
    if (result?.success) {
      toast.info('Layout & Print settings reset to factory defaults.');
    }
    setSaved(false);
  };

  return (
    <Grid container spacing={3} alignItems="flex-start">
      {/* Left Column: Controls */}
      <Grid item xs={12} lg={5}>
        <Box sx={{ mb: 2 }}>
          <Typography variant="h6" fontWeight={800} color="#30368a">
            Layout &amp; Print Template Manager
          </Typography>
          <Typography variant="caption" color="text.secondary">
            Saved per-company in MongoDB and synced automatically across Web, Desktop (.exe), and Android (.apk) for all 11 printable modules.
          </Typography>
        </Box>

        {saved && (
          <Alert icon={<CheckCircleIcon fontSize="inherit" />} severity="success" sx={{ mb: 2, borderRadius: 2 }}>
            Template settings saved and applied to all printable modules.
          </Alert>
        )}

        {/* Section 1: Branding, Alignment & Accent Color */}
        <Paper variant="outlined" sx={{ p: 2, mb: 2, borderRadius: 2.5, bgcolor: '#f8fafc' }}>
          <Typography variant="subtitle2" fontWeight={700} color="#30368a" sx={{ mb: 1.5 }}>
            1. Logo Alignment &amp; Accent Color
          </Typography>

          <Box sx={{ mb: 1.5 }}>
            <Typography variant="caption" fontWeight={700} color="#475569" display="block" sx={{ mb: 0.5 }}>
              Logo Position
            </Typography>
            <Box sx={{ display: 'flex', gap: 1 }}>
              {['left', 'center', 'right'].map((align) => (
                <Button
                  key={align}
                  size="small"
                  variant={localConfig['--header-logo-alignment'] === align ? 'contained' : 'outlined'}
                  onClick={() => updateField('--header-logo-alignment', align)}
                  sx={{
                    flex: 1,
                    textTransform: 'capitalize',
                    fontWeight: 700,
                    bgcolor: localConfig['--header-logo-alignment'] === align ? '#30368a' : '#fff',
                  }}
                >
                  {align}
                </Button>
              ))}
            </Box>
          </Box>

          <Box sx={{ mb: 1.5 }}>
            <Typography variant="caption" fontWeight={700} color="#475569" display="block" sx={{ mb: 0.5 }}>
              Company Text Alignment
            </Typography>
            <Box sx={{ display: 'flex', gap: 1 }}>
              {['left', 'center', 'right'].map((align) => (
                <Button
                  key={align}
                  size="small"
                  variant={localConfig['--header-text-alignment'] === align ? 'contained' : 'outlined'}
                  onClick={() => updateField('--header-text-alignment', align)}
                  sx={{
                    flex: 1,
                    textTransform: 'capitalize',
                    fontWeight: 700,
                    bgcolor: localConfig['--header-text-alignment'] === align ? '#30368a' : '#fff',
                  }}
                >
                  {align}
                </Button>
              ))}
            </Box>
          </Box>

          <Box>
            <Typography variant="caption" fontWeight={700} color="#475569" display="block" sx={{ mb: 0.75 }}>
              Document Accent Color
            </Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
              {ACCENT_PRESETS.map((preset) => (
                <Box
                  key={preset.color}
                  onClick={() => updateField('--print-accent-color', preset.color)}
                  title={preset.label}
                  sx={{
                    width: 28,
                    height: 28,
                    borderRadius: '50%',
                    bgcolor: preset.color,
                    cursor: 'pointer',
                    border: localConfig['--print-accent-color'] === preset.color ? '3px solid #0f172a' : '2px solid #fff',
                    boxShadow: '0 1px 4px rgba(0,0,0,0.25)',
                  }}
                />
              ))}
              <input
                type="color"
                value={localConfig['--print-accent-color'] || '#202a5a'}
                onChange={(e) => updateField('--print-accent-color', e.target.value)}
                style={{ width: 34, height: 28, border: 'none', background: 'transparent', cursor: 'pointer' }}
                title="Custom Accent Color"
              />
              <Typography variant="caption" sx={{ fontFamily: 'monospace', color: '#334155', fontWeight: 700 }}>
                {localConfig['--print-accent-color'] || '#202a5a'}
              </Typography>
            </Box>
          </Box>
        </Paper>

        {/* Section 2: Typography & Spacing Sliders */}
        <Paper variant="outlined" sx={{ p: 2, mb: 2, borderRadius: 2.5, bgcolor: '#f8fafc' }}>
          <Typography variant="subtitle2" fontWeight={700} color="#30368a" sx={{ mb: 1.5 }}>
            2. Logo Size, Typography &amp; Table Spacing
          </Typography>
          {SLIDERS.map(({ key, label, unit, min, max, step, description }) => {
            const currentPx = parsePx(localConfig[key], min);
            return (
              <Box key={key} sx={{ mb: 1.5 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Typography variant="caption" fontWeight={700} color="#1e293b">
                    {label}
                  </Typography>
                  <Typography variant="caption" fontWeight={800} color="#30368a">
                    {currentPx}{unit}
                  </Typography>
                </Box>
                <input
                  type="range"
                  min={min}
                  max={max}
                  step={step}
                  value={currentPx}
                  onChange={(e) => updateField(key, `${Number(e.target.value)}${unit}`)}
                  style={{ width: '100%', accentColor: '#30368a', cursor: 'pointer' }}
                />
                <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.68rem', display: 'block', mt: -0.5 }}>
                  {description}
                </Typography>
              </Box>
            );
          })}
        </Paper>

        {/* Section 3: Paper Size & Margins */}
        <Paper variant="outlined" sx={{ p: 2, mb: 2, borderRadius: 2.5, bgcolor: '#f8fafc' }}>
          <Typography variant="subtitle2" fontWeight={700} color="#30368a" sx={{ mb: 1.5 }}>
            3. Paper Size &amp; Page Margins
          </Typography>
          <Box sx={{ display: 'flex', gap: 1, mb: 1.5 }}>
            {['A4', 'A5'].map((size) => (
              <Button
                key={size}
                size="small"
                variant={(localConfig.paperSize || 'A4') === size ? 'contained' : 'outlined'}
                onClick={() => updateField('paperSize', size)}
                sx={{
                  flex: 1,
                  fontWeight: 700,
                  bgcolor: (localConfig.paperSize || 'A4') === size ? '#30368a' : '#fff',
                }}
              >
                {size} Paper
              </Button>
            ))}
          </Box>
          <Grid container spacing={1}>
            {[
              ['pageMarginTop', 'Top (mm)'],
              ['pageMarginRight', 'Right (mm)'],
              ['pageMarginBottom', 'Bottom (mm)'],
              ['pageMarginLeft', 'Left (mm)'],
            ].map(([key, label]) => (
              <Grid item xs={6} sm={3} key={key}>
                <TextField
                  label={label}
                  size="small"
                  type="number"
                  inputProps={{ min: 0, max: 35 }}
                  value={parsePx(localConfig[key], 10)}
                  onChange={(e) => {
                    const v = Math.max(0, Math.min(35, Number(e.target.value) || 0));
                    updateField(key, `${v}mm`);
                  }}
                  fullWidth
                  sx={{ bgcolor: '#fff' }}
                />
              </Grid>
            ))}
          </Grid>
        </Paper>

        {/* Section 4: Section Visibility Toggles */}
        <Paper variant="outlined" sx={{ p: 2, mb: 2.5, borderRadius: 2.5, bgcolor: '#f8fafc' }}>
          <Typography variant="subtitle2" fontWeight={700} color="#30368a" sx={{ mb: 1 }}>
            4. Document Section Visibility
          </Typography>
          <Box sx={{ display: 'flex', flexDirection: 'column' }}>
            {[
              ['showBankDetails', 'Show Bank Details (Invoice & Quotation)'],
              ['showTermsAndConditions', 'Show Terms & Conditions'],
              ['showStampSignature', 'Show Stamp / Signature Sign-Off Block'],
              ['showDefectReference', 'Show Defect / Reference Line'],
              ['showTvaLine', 'Show TVA / Tax Summary Line'],
            ].map(([key, label]) => (
              <FormControlLabel
                key={key}
                control={
                  <Switch
                    size="small"
                    checked={localConfig[key] !== false}
                    onChange={(e) => updateField(key, e.target.checked)}
                    sx={{
                      '& .MuiSwitch-switchBase.Mui-checked': { color: '#30368a' },
                      '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': { backgroundColor: '#30368a' },
                    }}
                  />
                }
                label={<Typography variant="body2" fontWeight={500}>{label}</Typography>}
              />
            ))}
          </Box>
        </Paper>

        {/* Action Buttons */}
        <Box sx={{ display: 'flex', gap: 1.5 }}>
          <Button
            variant="outlined"
            startIcon={<RestartAltIcon />}
            onClick={handleReset}
            disabled={saving}
            sx={{ flex: 1, textTransform: 'none', fontWeight: 700, borderRadius: 2, py: 1.1 }}
          >
            Reset to Defaults
          </Button>
          <Button
            variant="contained"
            startIcon={saving ? <CircularProgress size={16} color="inherit" /> : <SaveIcon />}
            onClick={handleSave}
            disabled={saving}
            sx={{
              flex: 1.5,
              bgcolor: saved ? '#16a34a' : '#30368a',
              '&:hover': { bgcolor: saved ? '#15803d' : '#202a5a' },
              textTransform: 'none',
              fontWeight: 700,
              borderRadius: 2,
              py: 1.1,
            }}
          >
            {saving ? 'Saving...' : saved ? 'Saved & Synced!' : 'Save & Apply'}
          </Button>
        </Box>
      </Grid>

      {/* Right Column: Sticky Live Preview across all 11 modules */}
      <Grid item xs={12} lg={7}>
        <Box sx={{ position: { lg: 'sticky' }, top: { lg: 80 } }}>
          <LiveDocumentPreview
            localConfig={localConfig}
            setLocalConfig={setLocalConfig}
            setSaved={setSaved}
            branchInfo={branchInfo}
          />
        </Box>
      </Grid>
    </Grid>
  );
}

export default LayoutTemplateManager;
