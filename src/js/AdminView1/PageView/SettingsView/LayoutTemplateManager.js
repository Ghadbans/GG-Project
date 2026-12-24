import React, { useState, useEffect } from 'react';
import {
  Tabs,
  Tab,
  Box,
  Typography,
  Switch,
  FormControlLabel,
  Button,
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
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong';
import { toast } from 'react-toastify';
import useLayoutConfig, { DEFAULT_POS_CONFIG, mergeLayoutConfig } from '../../../hooks/useLayoutConfig';
import useCompanyProfile from '../../../hooks/useCompanyProfile';
import { normalizeImageSrc } from '../../../utils/imageSrcUtils';
import defaultLogo from '../../../img/images.png';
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
    description: 'Controls logo width across all A4/A5 document headers.',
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
  { id: 'posThermal', label: 'POS Receipt (Thermal)' },
];

const parseNum = (val, fallback = 0) => {
  const n = parseFloat(String(val || '').replace(/[^0-9.-]/g, ''));
  return Number.isNaN(n) ? fallback : n;
};

function LiveDocumentPreview({ tabIndex, setTabIndex, localConfig, setLocalConfig, setSaved, branchInfo }) {
  const [dragState, setDragState] = useState({ dragging: null, startX: 0, startOffset: 0 });

  const globalFontSize = parseNum(localConfig['--global-font-size'], 12);
  const tablePadding = parseNum(localConfig['--table-padding'], 5);
  const accentColor = localConfig['--print-accent-color'] || '#202a5a';
  const paperSize = localConfig.paperSize || 'A4';
  const showBank = localConfig.showBankDetails !== false;
  const showTerms = localConfig.showTermsAndConditions !== false;
  const showStamp = localConfig.showStampSignature !== false;
  const showDefect = localConfig.showDefectReference !== false;
  const showTva = localConfig.showTvaLine !== false;
  const posCfg = { ...DEFAULT_POS_CONFIG, ...(localConfig.posConfig || {}) };

  const activeModule = PREVIEW_MODULES[tabIndex]?.id || 'invoice';
  const isPosTab = activeModule === 'posThermal';

  const handleMouseDown = (e, block) => {
    e.preventDefault();
    const currentOffset = parseNum(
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
      setLocalConfig((prev) => ({ ...prev, '--client-block-left-offset': `${Math.round(dragState.startOffset + deltaX)}px` }));
    } else {
      setLocalConfig((prev) => ({ ...prev, '--metadata-block-right-offset': `${Math.round(dragState.startOffset - deltaX)}px` }));
    }
    setSaved(false);
  };

  const handleMouseUp = () => {
    if (dragState.dragging) {
      setDragState({ dragging: null, startX: 0, startOffset: 0 });
    }
  };

  const cellStyle = {
    padding: `${tablePadding}px`,
    border: '1px solid #DDD',
    fontSize: `${globalFontSize}px`,
  };

  const realThStyle = {
    ...cellStyle,
    backgroundColor: '#e8f7fe',
    color: '#0f172a',
    fontWeight: 700,
    textTransform: 'uppercase',
  };

  const renderSectionDividerTitle = (label) => (
    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', margin: '8px 0 12px' }}>
      <div style={{ flex: 1, height: '1px', backgroundColor: '#cbd5e1' }} />
      <span style={{ color: accentColor, fontWeight: 700, fontSize: `${Math.max(globalFontSize, 11)}px`, letterSpacing: '0.6px' }}>
        {label}
      </span>
      <div style={{ flex: 1, height: '1px', backgroundColor: '#cbd5e1' }} />
    </div>
  );

  const renderDraggableMeta = (billLabel, clientName, clientAddr, metaRows) => (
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
          minWidth: '185px',
          cursor: 'ew-resize',
          fontStyle: 'normal',
        }}
      >
        <div style={{ fontSize: `${Math.max(globalFontSize - 2, 9)}px`, color: '#475569' }}>{billLabel}</div>
        <div style={{ fontWeight: 800, fontSize: `${globalFontSize + 1}px`, color: '#0f172a' }}>{clientName}</div>
        <div style={{ fontSize: `${Math.max(globalFontSize - 2, 9)}px`, color: '#334155' }}>{clientAddr}</div>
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
        <div style={{ display: 'grid', gridTemplateColumns: 'auto 1fr', columnGap: '18px', rowGap: '3px', fontSize: `${Math.max(globalFontSize - 1, 9.5)}px` }}>
          {metaRows.map(([k, v]) => (
            <React.Fragment key={k}>
              <div style={{ fontWeight: 700, color: '#0f172a', textAlign: 'left' }}>{k}</div>
              <div style={{ textAlign: 'left', color: '#1e293b' }}>{v}</div>
            </React.Fragment>
          ))}
        </div>
      </div>
    </section>
  );

  const renderBankAndTerms = () => (
    <div style={{ marginTop: '10px', fontSize: `${Math.max(globalFontSize - 2.5, 8.5)}px`, textAlign: 'left', color: '#1e293b' }}>
      {showBank && (
        <div style={{ lineHeight: 1.45, fontWeight: 700, marginBottom: '6px' }}>
          BANK: {branchInfo.bankName || 'SOFIBANQUE SA'}<br />
          ENTITLED: {branchInfo.entitled || branchInfo.companyName || 'GLOBAL GATE SARL'}<br />
          BANK ACCOUNT: {branchInfo.bankAccount || '00023233330214247020073'}<br />
          CODE SWIFT: {branchInfo.codeSwift || 'SFBXCDKIXXX'}
        </div>
      )}
      {showTerms && (
        <div style={{ lineHeight: 1.35, color: '#334155' }}>
          <div style={{ fontWeight: 700, marginBottom: '2px' }}>TERMS &amp; CONDITIONS</div>
          <div>{(branchInfo.termsCondition || 'ESTIMATES ARE FOR LABOR AND ADDITIONAL MATERIAL ONLY, MATERIALS SOLD ARE NEITHER TAKEN BACK OR EXCHANGED.').toUpperCase()}</div>
        </div>
      )}
    </div>
  );

  const renderStampSignOff = (leftTitle = 'Prepared By (Global Gate)', rightTitle = 'Authorized / Client Signature') => {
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
          fontSize: `${Math.max(globalFontSize - 1.5, 9)}px`,
        }}
      >
        <div>
          <div style={{ fontWeight: 700, color: accentColor, marginBottom: '18px' }}>{leftTitle}</div>
          <div style={{ borderBottom: '1px solid #94a3b8', width: '82%' }} />
        </div>
        <div>
          <div style={{ fontWeight: 700, color: accentColor, marginBottom: '18px' }}>{rightTitle}</div>
          <div style={{ borderBottom: '1px solid #94a3b8', width: '82%' }} />
        </div>
      </div>
    );
  };

  // Real Invoice (INV-002839) & Quotation (Q-001782) renderer
  const renderInvoiceOrQuotation = (isQuote) => {
    const rows = isQuote
      ? [
          { num: 1, item: 'CABLE VTMB 4X35MM F', desc: 'PER MTR', qty: '40 MTR', rate: '$37', disc: '%0', total: '$1,480.00' },
          { num: 2, item: 'CABLE VTMB 4X4MM', desc: '4X4MMX100 PER METERS', qty: '500 UNIT', rate: '$6.2', disc: '%0', total: '$3,100.00' },
          { num: 3, item: 'CABLE VTMB 4X6MM', desc: 'VTMB GREY PER MTR', qty: '400 MTR', rate: '$8.2', disc: '%0', total: '$3,280.00' },
        ]
      : [
          { num: 1, item: 'HISENSE SPLIT 9BTU', desc: 'CA | 3M COPPER COIL', qty: '1', rate: '$245', disc: '%0', total: '$245.00' },
          { num: 2, item: 'AIRCON INSTALLATION', desc: 'INCLUDES WARRANTY ON INSTALLATION ONLY (EXCLUDES MAINTENANCE)', qty: '1', rate: '$50', disc: '%20', total: '$40.00' },
          { num: 3, item: 'DISMANTLING FEES', desc: '', qty: '1', rate: '$30', disc: '%66.66', total: '$10.00' },
        ];

    const subTotal = isQuote ? 7860 : 295;
    const tva = showTva ? Number((subTotal * 0.16).toFixed(2)) : 0;
    const grandTotal = Number((subTotal + tva).toFixed(2));
    const fmt = (n) => `$${n.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`;

    return (
      <>
        {renderSectionDividerTitle(isQuote ? 'QUOTATION' : 'INVOICE')}
        {renderDraggableMeta(
          'Bill To',
          isQuote ? 'HMB ALUMINIUM SARL' : 'SPARTAN QUARRIES',
          isQuote ? 'DRC CONGO,KOLWEZI , LDK AV.' : 'SALONGO AV.,DRC CONGO KOLWEZI',
          isQuote
            ? [
                ['Quotation #', 'Q-001782'],
                ['Date', '24/12/2026'],
                ['Subject', 'SALES ORDER'],
                ...(showDefect ? [['Defect', 'ELECTRICAL SUPPLY']] : []),
              ]
            : [
                ['Invoice #', 'INV-002839'],
                ['Date', '23/12/2026'],
                ['Due Date', '24/12/2026'],
                ['Subject', 'AIRCON SPLIT 9BTU COOL'],
                ...(showDefect ? [['Defect', 'AIRCON INSTALLATION']] : []),
              ]
        )}

        <div style={{ fontWeight: 700, fontSize: `${Math.max(globalFontSize - 2, 9)}px`, marginBottom: '4px', color: '#0f172a' }}>
          NOTE
        </div>

        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: `${globalFontSize}px` }}>
          <thead>
            <tr>
              <th style={{ ...realThStyle, width: '5%', textAlign: 'center' }}>#</th>
              <th style={{ ...realThStyle, width: '24%', textAlign: 'left' }}>ITEM</th>
              <th style={{ ...realThStyle, width: '31%', textAlign: 'left' }}>DESCRIPTION</th>
              <th style={{ ...realThStyle, width: '10%', textAlign: 'center' }}>QTY</th>
              <th style={{ ...realThStyle, width: '10%', textAlign: 'right' }}>RATE</th>
              <th style={{ ...realThStyle, width: '9%', textAlign: 'right' }}>DISCOUNT</th>
              <th style={{ ...realThStyle, width: '11%', textAlign: 'right' }}>TOTAL</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.num}>
                <td style={{ ...cellStyle, textAlign: 'center' }}>{r.num}</td>
                <td style={{ ...cellStyle, fontWeight: 600 }}>{r.item}</td>
                <td style={cellStyle}>{r.desc}</td>
                <td style={{ ...cellStyle, textAlign: 'center' }}>{r.qty}</td>
                <td style={{ ...cellStyle, textAlign: 'right' }}>{r.rate}</td>
                <td style={{ ...cellStyle, textAlign: 'right' }}>{r.disc}</td>
                <td style={{ ...cellStyle, textAlign: 'right', fontWeight: 600 }}>{r.total}</td>
              </tr>
            ))}
            <tr>
              <td colSpan={3} style={{ padding: `${tablePadding}px`, border: 'none', fontSize: `${Math.max(globalFontSize - 1, 9.5)}px` }}>
                THANKS FOR YOUR BUSINESS.
              </td>
              <td colSpan={2} style={{ padding: `${tablePadding}px`, borderBottom: '1px solid #DDD', textAlign: 'right', fontWeight: 600 }}>
                SUB TOTAL<br /><span style={{ fontSize: '85%' }}>(TAX EXCLUDED)</span>
              </td>
              <td colSpan={2} style={{ padding: `${tablePadding}px`, borderBottom: '1px solid #DDD', textAlign: 'right', fontWeight: 600 }}>
                {fmt(subTotal)}
              </td>
            </tr>
            {showTva && (
              <tr>
                <td colSpan={3} style={{ border: 'none' }} />
                <td colSpan={2} style={{ padding: `${tablePadding}px`, borderBottom: '1px solid #DDD', textAlign: 'right' }}>
                  TVA @ 16%
                </td>
                <td colSpan={2} style={{ padding: `${tablePadding}px`, borderBottom: '1px solid #DDD', textAlign: 'right' }}>
                  {fmt(tva)}
                </td>
              </tr>
            )}
            <tr>
              <td colSpan={3} style={{ border: 'none' }} />
              <td colSpan={2} style={{ padding: `${tablePadding}px`, borderBottom: '1px solid #DDD', textAlign: 'right', fontWeight: 700 }}>
                TOTAL
              </td>
              <td colSpan={2} style={{ padding: `${tablePadding}px`, borderBottom: '1px solid #DDD', textAlign: 'right', fontWeight: 700 }}>
                {fmt(grandTotal)}
              </td>
            </tr>
            {!isQuote && (
              <tr>
                <td colSpan={3} style={{ border: 'none' }} />
                <td colSpan={2} style={{ padding: `${tablePadding}px`, borderBottom: '1px solid #DDD', textAlign: 'right' }}>
                  AMOUNT PAID
                </td>
                <td colSpan={2} style={{ padding: `${tablePadding}px`, borderBottom: '1px solid #DDD', textAlign: 'right' }}>
                  {fmt(grandTotal)}
                </td>
              </tr>
            )}
            <tr>
              <td colSpan={3} style={{ border: 'none' }} />
              <td colSpan={2} style={{ padding: `${tablePadding}px`, borderBottom: '1px solid #DDD', textAlign: 'right', color: accentColor, fontWeight: 800 }}>
                BALANCE DUE
              </td>
              <td colSpan={2} style={{ padding: `${tablePadding}px`, borderBottom: '1px solid #DDD', textAlign: 'right', color: accentColor, fontWeight: 800 }}>
                {isQuote ? fmt(grandTotal) : '$0.00'}
              </td>
            </tr>
            <tr>
              <td colSpan={3} style={{ border: 'none' }} />
              <td colSpan={2} style={{ padding: `${tablePadding}px`, textAlign: 'center', fontWeight: 600 }}>
                TOTAL IN WORDS
              </td>
              <td colSpan={2} style={{ padding: `${tablePadding}px`, textAlign: 'left', fontSize: `${Math.max(globalFontSize - 1.5, 9)}px` }}>
                {isQuote ? 'SEVEN THOUSAND EIGHT HUNDRED SIXTY DOLLARS' : 'TWO HUNDRED NINETY FIVE DOLLARS'}
              </td>
            </tr>
          </tbody>
        </table>

        {renderStampSignOff('Authorized Signature (Global Gate)', 'Client Stamp & Signature')}
        {renderBankAndTerms()}
      </>
    );
  };

  // Real Maintenance Order (M-001474) boxed Job Card renderer
  const renderMaintenanceJobCard = () => {
    const boxTh = {
      padding: `${Math.max(tablePadding, 4)}px`,
      border: '1px solid #000',
      fontWeight: 800,
      textAlign: 'center',
      backgroundColor: '#ffffff',
      color: '#000',
      fontSize: `${globalFontSize}px`,
      textTransform: 'uppercase',
    };
    const boxTd = {
      padding: `${Math.max(tablePadding, 4)}px 8px`,
      border: '1px solid #000',
      fontSize: `${Math.max(globalFontSize - 0.5, 9.5)}px`,
      color: '#000',
    };

    return (
      <div style={{ marginTop: '8px' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '10px' }}>
          <thead>
            <tr>
              <th colSpan={4} style={boxTh}>JOB CARD INFO</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td style={{ ...boxTd, width: '32%', fontWeight: 600 }}>MAINTENANCE ORDER DATE</td>
              <td style={{ ...boxTd, width: '18%' }}>24/12/2026</td>
              <td style={{ ...boxTd, width: '30%', fontWeight: 600 }}>MAINTENANCE ORDER NO.</td>
              <td style={{ ...boxTd, width: '20%', fontWeight: 700 }}>M-001474</td>
            </tr>
            <tr>
              <td style={{ ...boxTd, fontWeight: 600 }}>VISIT DATE</td>
              <td style={boxTd}>26/12/2026</td>
              <td style={{ ...boxTd, fontWeight: 600 }}>STATUS</td>
              <td style={{ ...boxTd, fontWeight: 700 }}>OPEN</td>
            </tr>
          </tbody>
        </table>

        <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '10px' }}>
          <thead>
            <tr>
              <th colSpan={4} style={boxTh}>CLIENT INFO</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td style={{ ...boxTd, width: '22%', fontWeight: 600 }}>CUSTOMER NAME</td>
              <td style={{ ...boxTd, width: '38%', fontWeight: 700 }}>RANIME JEWELRY</td>
              <td style={{ ...boxTd, width: '15%', fontWeight: 600 }}>PHONE</td>
              <td style={{ ...boxTd, width: '25%' }}>243819914000</td>
            </tr>
            <tr>
              <td style={{ ...boxTd, fontWeight: 600 }}>ADDRESS</td>
              <td colSpan={3} style={boxTd}>MALU RN39</td>
            </tr>
          </tbody>
        </table>

        <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '10px' }}>
          <thead>
            <tr>
              <th colSpan={4} style={boxTh}>APPLIANCE INFO</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td style={{ ...boxTd, width: '28%', fontWeight: 600 }}>ITEM DESCRIPTION</td>
              <td colSpan={3} style={{ ...boxTd, fontWeight: 700 }}>DB (DISTRIBUTION BOARD)</td>
            </tr>
            <tr>
              <td style={{ ...boxTd, fontWeight: 600 }}>BRAND</td>
              <td style={{ ...boxTd, width: '24%' }}>SCHNEIDER</td>
              <td style={{ ...boxTd, width: '22%', fontWeight: 600 }}>SERIAL NO.</td>
              <td style={{ ...boxTd, width: '26%' }}>SN-2026-441</td>
            </tr>
            <tr>
              <td style={{ ...boxTd, fontWeight: 600 }}>MODEL</td>
              <td style={boxTd}>ACTI9 3P</td>
              <td style={{ ...boxTd, fontWeight: 600 }}>WARRANTY STATUS</td>
              <td style={boxTd}>OUT OF WARRANTY</td>
            </tr>
            {showDefect && (
              <tr>
                <td style={{ ...boxTd, fontWeight: 600 }}>DEFECT DESCRIPTION</td>
                <td colSpan={3} style={boxTd}>INSTALL SIGNAL LIGHT ON DB</td>
              </tr>
            )}
          </tbody>
        </table>

        {showTerms && (
          <div style={{ fontSize: `${Math.max(globalFontSize - 2.5, 8.5)}px`, color: '#334155', marginTop: '6px' }}>
            <strong>TERMS:</strong> {(branchInfo.termsCondition || '').slice(0, 160)}
          </div>
        )}
        {renderStampSignOff('Assigned Technician', 'Client Approval & Signature')}
      </div>
    );
  };

  // Real POS Thermal Receipt (S-001629) renderer — strictly isolated (Rule 37)
  const renderPosThermalReceipt = () => {
    const receiptFont = parseNum(posCfg.posFontSize, 9.5);
    const receiptMaxWidth = posCfg.paperWidth === '58mm' ? '245px' : '320px';
    const safePosLogo = normalizeImageSrc(branchInfo.logo) || defaultLogo;
    const posRccm = String(branchInfo.rccm || 'RCM CD/KWZ/RCCM/22-B-00317').trim();
    const posNat = String(branchInfo.natId || 'ID NAT 14-H5300N11179P').trim();

    return (
      <Box
        sx={{
          width: '100%',
          maxWidth: receiptMaxWidth,
          bgcolor: '#ffffff',
          boxShadow: '0 4px 16px rgba(15, 23, 42, 0.14)',
          borderRadius: '2px',
          p: 2,
          color: '#000000',
          fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif',
          fontSize: `${receiptFont}px`,
          lineHeight: 1.2,
          transition: 'max-width 0.2s ease',
        }}
      >
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: `${receiptFont}px`, color: '#000' }}>
          <thead>
            {posCfg.showLogo && (
              <tr>
                <th colSpan={5} style={{ textAlign: 'center', paddingBottom: '4px' }}>
                  <img src={safePosLogo} alt="POS Logo" style={{ maxHeight: '34px', maxWidth: '120px', objectFit: 'contain' }} />
                </th>
              </tr>
            )}
            <tr>
              <th colSpan={5} style={{ textAlign: 'center', fontWeight: 800, fontSize: `${receiptFont + 1.5}px`, paddingBottom: '2px' }}>
                {branchInfo.companyName || 'GLOBAL GATE SARL'}
              </th>
            </tr>
            <tr>
              <th colSpan={5} style={{ textAlign: 'center', fontWeight: 400, fontSize: `${Math.max(receiptFont - 1, 7.5)}px`, lineHeight: 1.25 }}>
                {posCfg.showAddress !== false && (
                  <>
                    {/^r(c)?cm\b/i.test(posRccm) ? posRccm : `RCCM ${posRccm}`}<br />
                    {/^id\s*nat\b/i.test(posNat) ? posNat : `ID NAT ${posNat}`}<br />
                    {branchInfo.address || 'AVENUE SALONGO Q/INDUSTRIEL C/MANIKA'}<br />
                    {branchInfo.province || 'KOLWEZI LUALABA'}<br />
                    {branchInfo.country || 'DR CONGO'}<br />
                  </>
                )}
                {posCfg.showPhone && (branchInfo.phone || '+243 827 722 222') && (
                  <>TEL: {branchInfo.phone || '+243 827 722 222'}<br /></>
                )}
                <span style={{ fontWeight: 800, fontSize: `${receiptFont + 0.5}px` }}>INVOICE</span>
              </th>
            </tr>
            <tr>
              <th colSpan={1} style={{ textAlign: 'left', fontWeight: 400, paddingTop: '4px' }}>CLIENT:</th>
              <th colSpan={4} style={{ textAlign: 'left', fontWeight: 800, paddingTop: '4px' }}>WALK-IN CUST</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td style={{ padding: '2px 1px' }}>INVOICE:</td>
              <td style={{ padding: '2px 1px' }}>1629</td>
              <td style={{ padding: '2px 1px' }}>TIME:</td>
              <td colSpan={2} style={{ padding: '2px 1px' }}>13:00 H</td>
            </tr>
            <tr>
              <td style={{ padding: '2px 1px' }}>DATE:</td>
              <td style={{ padding: '2px 1px' }}>24-12-2026</td>
              <td style={{ padding: '2px 1px' }}>USER:</td>
              <td colSpan={2} style={{ padding: '2px 1px' }}>ANNIE MULAJ</td>
            </tr>
            <tr>
              <th style={{ borderTop: '1px solid #DDD', borderBottom: '1px solid #DDD', textAlign: 'left', padding: '3px 1px', width: '5%' }}>#</th>
              <th style={{ borderTop: '1px solid #DDD', borderBottom: '1px solid #DDD', textAlign: 'left', padding: '3px 2px', width: '37%' }}>ITEM</th>
              <th style={{ borderTop: '1px solid #DDD', borderBottom: '1px solid #DDD', textAlign: 'center', padding: '3px 2px', width: '16%' }}>QTY</th>
              <th style={{ borderTop: '1px solid #DDD', borderBottom: '1px solid #DDD', textAlign: 'right', padding: '3px 2px', width: '21%' }}>RATE</th>
              <th style={{ borderTop: '1px solid #DDD', borderBottom: '1px solid #DDD', textAlign: 'right', padding: '3px 1px', width: '21%' }}>TOTAL</th>
            </tr>
            <tr>
              <td style={{ borderBottom: '1px solid #DDD', padding: '3px 1px', verticalAlign: 'top' }}>1</td>
              <td style={{ borderBottom: '1px solid #DDD', padding: '3px 2px', verticalAlign: 'top' }}>INDICATOR DIGITAL PANEL LIGHT SQAURE RED AC KE</td>
              <td style={{ borderBottom: '1px solid #DDD', padding: '3px 2px', textAlign: 'center', verticalAlign: 'top' }}>2 UNIT</td>
              <td style={{ borderBottom: '1px solid #DDD', padding: '3px 2px', textAlign: 'right', verticalAlign: 'top', whiteSpace: 'nowrap' }}>FC6,900.00</td>
              <td style={{ borderBottom: '1px solid #DDD', padding: '3px 1px', textAlign: 'right', verticalAlign: 'top', whiteSpace: 'nowrap' }}>FC13,800.00</td>
            </tr>
            <tr>
              <td />
              <td style={{ borderBottom: '1px solid #DDD', padding: '3px 2px' }}>TOTAL</td>
              <td colSpan={3} style={{ borderBottom: '1px solid #DDD', padding: '3px 1px', textAlign: 'right' }}>FC13,800.00 ($6.00)</td>
            </tr>
            <tr>
              <td colSpan={3} />
              <th colSpan={2} style={{ borderBottom: '1px solid #DDD', textAlign: 'center', padding: '3px 1px' }}>TAX DETAILS</th>
            </tr>
            <tr>
              <td colSpan={2} style={{ textAlign: 'right', padding: '2px' }}>GROSS AMOUNT</td>
              <th colSpan={3} style={{ textAlign: 'right', padding: '2px' }}>FC13,800.00 ($6.00)</th>
            </tr>
            <tr>
              <td colSpan={2} style={{ textAlign: 'right', padding: '2px' }}>TVA @ 16%</td>
              <th colSpan={3} style={{ borderBottom: '1px solid #DDD', textAlign: 'right', padding: '2px' }}>FC0.00 ($0.00)</th>
            </tr>
            <tr>
              <td colSpan={2} style={{ textAlign: 'right', padding: '2px' }}>TOTAL GENERAL</td>
              <th colSpan={3} style={{ borderBottom: '1px solid #DDD', textAlign: 'right', padding: '2px' }}>FC13,800.00 ($6.00)</th>
            </tr>
            <tr>
              <td colSpan={2} style={{ textAlign: 'right', padding: '2px' }}>AMOUNT RECEIVED</td>
              <th colSpan={3} style={{ borderBottom: '1px solid #DDD', textAlign: 'right', padding: '2px' }}>FC 14,000.00</th>
            </tr>
            <tr>
              <td colSpan={2} style={{ textAlign: 'right', padding: '2px' }}>AMOUNT PAID</td>
              <th colSpan={3} style={{ borderBottom: '1px solid #DDD', textAlign: 'right', padding: '2px' }}>FC14,000.00 ($6.09)</th>
            </tr>
            {posCfg.showFooterThankYou !== false && (
              <tr>
                <td colSpan={5} style={{ borderTop: '1px solid #DDD', borderBottom: '1px solid #DDD', padding: '4px 1px', paddingTop: '5px' }}>
                  {posCfg.posFooterText || 'THANK YOU FOR YOUR VISIT. GOODS SOLD ARE NEITHER RETURNED OR EXCHANGED.'}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </Box>
    );
  };

  const renderOtherModule = () => {
    switch (activeModule) {
      case 'payment':
        return (
          <>
            {renderSectionDividerTitle('PAYMENT RECEIPT')}
            {renderDraggableMeta('Payment From', 'SPARTAN QUARRIES', 'SALONGO AV.,DRC CONGO KOLWEZI', [
              ['PAY #', 'PAY-001245'],
              ['Date', '24/12/2026'],
              ['Mode', 'BANK TRANSFER'],
            ])}
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr>
                  <th style={{ ...realThStyle, textAlign: 'center' }}>#</th>
                  <th style={{ ...realThStyle, textAlign: 'left' }}>INVOICE #</th>
                  <th style={{ ...realThStyle, textAlign: 'center' }}>DATE</th>
                  <th style={{ ...realThStyle, textAlign: 'right' }}>AMOUNT PAID</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td style={{ ...cellStyle, textAlign: 'center' }}>1</td>
                  <td style={cellStyle}>INV-002839</td>
                  <td style={{ ...cellStyle, textAlign: 'center' }}>24/12/2026</td>
                  <td style={{ ...cellStyle, textAlign: 'right', fontWeight: 700 }}>$295.00</td>
                </tr>
              </tbody>
            </table>
            {renderStampSignOff('Cashier / Accounts', 'Customer Signature')}
          </>
        );
      case 'itemPurchase':
        return (
          <>
            {renderSectionDividerTitle('ITEM PURCHASE VOUCHER')}
            {renderDraggableMeta('Supplier', 'ELECTRICITY WORLD SARL', 'KOLWEZI, DRC', [
              ['Purchase #', 'IP-003771'],
              ['Date', '24/12/2026'],
              ...(showDefect ? [['Reason', 'Warehouse Stock']] : []),
            ])}
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr>
                  <th style={{ ...realThStyle, textAlign: 'left' }}>ITEM</th>
                  <th style={{ ...realThStyle, textAlign: 'center' }}>QTY</th>
                  <th style={{ ...realThStyle, textAlign: 'right' }}>RATE</th>
                  <th style={{ ...realThStyle, textAlign: 'right' }}>TOTAL</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td style={cellStyle}>CABLE VTMB 4X35MM F</td>
                  <td style={{ ...cellStyle, textAlign: 'center' }}>100 MTR</td>
                  <td style={{ ...cellStyle, textAlign: 'right' }}>$61.00</td>
                  <td style={{ ...cellStyle, textAlign: 'right' }}>$6,100.00</td>
                </tr>
              </tbody>
            </table>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8, marginTop: 10, padding: 8, border: '1px solid #cbd5e1', borderRadius: 4, fontSize: `${Math.max(globalFontSize - 1, 9.5)}px` }}>
              <div><div style={{ color: '#64748b' }}>Total Amount</div><strong>$6,100.00</strong></div>
              <div><div style={{ color: '#dc2626' }}>Returned</div><strong style={{ color: '#dc2626' }}>-$1,350.00</strong></div>
              <div><div style={{ color: '#16a34a' }}>Total Paid</div><strong style={{ color: '#16a34a' }}>$0.00</strong></div>
              <div><div style={{ color: accentColor }}>Rest Amount</div><strong style={{ color: accentColor }}>$4,750.00</strong></div>
            </div>
            {renderStampSignOff('Prepared By (Global Gate)', 'Acknowledged / Received By (Supplier)')}
          </>
        );
      case 'supplierReturn':
        return (
          <>
            {renderSectionDividerTitle('ITEM RETURN / SUPPLIER RETURN')}
            {renderDraggableMeta('Returned To Supplier', 'ELECTRICITY WORLD SARL', 'KOLWEZI, DRC', [
              ['Return #', 'R-000754'],
              ['Linked IP', 'IP-003771'],
              ['Reason', 'Supplier Return'],
            ])}
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr>
                  <th style={{ ...realThStyle, textAlign: 'left' }}>ITEM RETURNED</th>
                  <th style={{ ...realThStyle, textAlign: 'center' }}>QTY</th>
                  <th style={{ ...realThStyle, textAlign: 'right' }}>DEDUCTED ($)</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td style={cellStyle}>CABLE VTMB 4X35MM F</td>
                  <td style={{ ...cellStyle, textAlign: 'center' }}>-22 MTR</td>
                  <td style={{ ...cellStyle, textAlign: 'right', color: '#dc2626', fontWeight: 700 }}>-$1,350.00</td>
                </tr>
              </tbody>
            </table>
            {renderStampSignOff('Storekeeper (Global Gate)', 'Supplier Representative')}
          </>
        );
      case 'deliveryNote':
        return (
          <>
            <div style={{ backgroundColor: accentColor, color: '#fff', padding: '7px 12px', borderRadius: 4, display: 'flex', justifyContent: 'space-between', margin: '6px 0 10px', fontSize: `${globalFontSize}px`, fontWeight: 800 }}>
              <span>DELIVERY NOTE / BORDEREAU DE LIVRAISON</span>
              <span>DN-000418 | 24/12/2026</span>
            </div>
            {renderDraggableMeta('Deliver To / Client', 'SPARTAN QUARRIES', 'SALONGO AV.,DRC CONGO KOLWEZI', [
              ...(showDefect ? [['Ref Invoice', 'INV-002839']] : []),
              ['Driver', 'J. MUKENDI'],
              ['Status', 'Delivered'],
            ])}
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr>
                  <th style={{ ...realThStyle, textAlign: 'center', width: '8%' }}>#</th>
                  <th style={{ ...realThStyle, textAlign: 'left' }}>ITEM DESCRIPTION</th>
                  <th style={{ ...realThStyle, textAlign: 'center', width: '20%' }}>DELIVERED QTY</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td style={{ ...cellStyle, textAlign: 'center' }}>1</td>
                  <td style={cellStyle}>HISENSE SPLIT 9BTU</td>
                  <td style={{ ...cellStyle, textAlign: 'center', fontWeight: 700 }}>1 UNIT</td>
                </tr>
              </tbody>
            </table>
            {showStamp && (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10, marginTop: 12, fontSize: `${Math.max(globalFontSize - 2, 8.5)}px` }}>
                {['Prepared By (Store)', 'Driver / Carrier', 'Received By (Client)'].map((t) => (
                  <div key={t} style={{ border: '1px solid #cbd5e1', borderRadius: 4, padding: 8, minHeight: 54 }}>
                    <div style={{ fontWeight: 700, color: accentColor }}>{t}</div>
                    <div style={{ marginTop: 22, borderTop: '1px dashed #94a3b8', paddingTop: 2 }}>Name &amp; Signature</div>
                  </div>
                ))}
              </div>
            )}
          </>
        );
      case 'inspection':
        return (
          <>
            <div style={{ width: '100%', height: '2px', backgroundColor: accentColor, margin: '6px 0 10px' }} />
            <div style={{ backgroundColor: '#f0f7ff', borderLeft: `4px solid ${accentColor}`, padding: '10px 12px', marginBottom: 10, borderRadius: '0 4px 4px 0', fontSize: `${globalFontSize}px` }}>
              <div style={{ fontWeight: 800, color: accentColor, marginBottom: 4 }}>Technical Inspection &amp; Corrective Action Report</div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 4, fontSize: `${Math.max(globalFontSize - 1, 9.5)}px` }}>
                <div><strong>Subject:</strong> 250kVA Standby Generator</div>
                <div><strong>Date:</strong> December 24, 2026</div>
                <div><strong>Client:</strong> PALM CENTER BLD</div>
                <div><strong>Report #:</strong> IR-000142</div>
              </div>
            </div>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr>
                  <th style={{ ...realThStyle, textAlign: 'left' }}>FINDING</th>
                  <th style={{ ...realThStyle, textAlign: 'center' }}>SEVERITY</th>
                  <th style={{ ...realThStyle, textAlign: 'left' }}>RECOMMENDATION</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td style={cellStyle}>Worn drive belt &amp; low coolant pressure</td>
                  <td style={{ ...cellStyle, textAlign: 'center', fontWeight: 700, color: '#d97706' }}>HIGH</td>
                  <td style={cellStyle}>Replace belt &amp; pressure-test radiator</td>
                </tr>
              </tbody>
            </table>
            {renderStampSignOff('Prepared By (Technical Dept.)', 'Client Acknowledgment / Approval')}
          </>
        );
      case 'tdr':
        return (
          <>
            {renderSectionDividerTitle('TECHNICIAN DAILY REPORT')}
            {renderDraggableMeta('Technician', 'PATRICK MUKENDI', 'Department: TECHNICIAN', [
              ['Report #', 'TDR-0084'],
              ['Date', '24/12/2026'],
              ['Branch', 'HQ'],
            ])}
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr>
                  <th style={{ ...realThStyle, textAlign: 'left' }}>LINKED JOB</th>
                  <th style={{ ...realThStyle, textAlign: 'left' }}>WORK DONE</th>
                  <th style={{ ...realThStyle, textAlign: 'center' }}>STATUS</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td style={cellStyle}>M-001474 (RANIME JEWELRY)</td>
                  <td style={cellStyle}>Installed DB signal indicator light &amp; verified load balancing.</td>
                  <td style={{ ...cellStyle, textAlign: 'center', color: '#16a34a', fontWeight: 700 }}>COMPLETED</td>
                </tr>
              </tbody>
            </table>
            {renderStampSignOff('Technician Signature', 'Operations Supervisor')}
          </>
        );
      case 'supplierStatement':
        return (
          <>
            {renderSectionDividerTitle('STATEMENT OF ACCOUNT — SUPPLIER')}
            {renderDraggableMeta('Supplier', 'ELECTRICITY WORLD SARL', 'KOLWEZI, DRC', [
              ['Period', '01/12/2026 - 24/12/2026'],
              ['Balance Due', '$4,750.00'],
            ])}
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr>
                  <th style={{ ...realThStyle, textAlign: 'left' }}>REF #</th>
                  <th style={{ ...realThStyle, textAlign: 'right' }}>PURCHASED</th>
                  <th style={{ ...realThStyle, textAlign: 'right' }}>PAID / RETURNED</th>
                  <th style={{ ...realThStyle, textAlign: 'right' }}>BALANCE</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td style={cellStyle}>IP-003771</td>
                  <td style={{ ...cellStyle, textAlign: 'right' }}>$6,100.00</td>
                  <td style={{ ...cellStyle, textAlign: 'right' }}>$0.00</td>
                  <td style={{ ...cellStyle, textAlign: 'right' }}>$6,100.00</td>
                </tr>
                <tr>
                  <td style={{ ...cellStyle, color: '#dc2626' }}>R-000754 (Supplier Return -&gt; IP-003771)</td>
                  <td style={{ ...cellStyle, textAlign: 'right', color: '#dc2626' }}>-$1,350.00</td>
                  <td style={{ ...cellStyle, textAlign: 'right' }}>$0.00</td>
                  <td style={{ ...cellStyle, textAlign: 'right', fontWeight: 700 }}>$4,750.00</td>
                </tr>
              </tbody>
            </table>
            {renderStampSignOff('Accounts Payable (Global Gate)', 'Supplier Confirmation')}
          </>
        );
      case 'payroll':
        return (
          <div style={{ marginTop: '6px' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr>
                  <th colSpan={5} style={{ padding: `${tablePadding}px`, border: '1px solid #DDD', backgroundColor: accentColor, color: '#fff', textAlign: 'center', fontWeight: 800 }}>
                    Salary Slip
                  </th>
                </tr>
                <tr>
                  <th colSpan={5} style={{ ...realThStyle, textAlign: 'center', textTransform: 'none' }}>
                    Salary Slip for the month Of: December-2026
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td style={cellStyle}>Employee Name</td>
                  <td colSpan={2} style={{ ...cellStyle, fontWeight: 700 }}>PATRICK MUKENDI</td>
                  <td style={cellStyle}>Total Days</td>
                  <td style={cellStyle}>26</td>
                </tr>
                <tr>
                  <td style={cellStyle}>Department</td>
                  <td colSpan={2} style={cellStyle}>TECHNICIAN</td>
                  <td style={cellStyle}>Paid Days</td>
                  <td style={cellStyle}>26</td>
                </tr>
                <tr>
                  <td style={cellStyle}>Net Pay</td>
                  <td colSpan={4} style={{ ...cellStyle, fontWeight: 800, color: accentColor }}>$650.00</td>
                </tr>
              </tbody>
            </table>
            {renderStampSignOff('HR / Finance', 'Employee Signature')}
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <Paper
      elevation={0}
      sx={{ border: '1px solid #cbd5e1', borderRadius: 2.5, overflow: 'hidden', bgcolor: '#fff' }}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
    >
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
            <Tab
              key={m.id}
              label={m.label}
              icon={m.id === 'posThermal' ? <ReceiptLongIcon sx={{ fontSize: 15 }} /> : undefined}
              iconPosition="start"
            />
          ))}
        </Tabs>
      </Box>

      {/* Paper / Thermal Roll Canvas */}
      <Box sx={{ bgcolor: '#eef2f6', p: 2.5, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        {isPosTab ? (
          <>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', width: '100%', maxWidth: posCfg.paperWidth === '58mm' ? '245px' : '320px', mb: 1 }}>
              <Chip
                label={`Thermal Roll: ${posCfg.paperWidth} | ${posCfg.posFontSize}`}
                size="small"
                sx={{ fontSize: '0.68rem', height: 20, bgcolor: '#dbeafe', color: '#1e3a8a', fontWeight: 700 }}
              />
            </Box>
            {renderPosThermalReceipt()}
          </>
        ) : (
          <Box
            sx={{
              width: '100%',
              maxWidth: paperSize === 'A5' ? '540px' : '740px',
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
                Real Module Template Preview
              </Typography>
            </Box>
            <PrintHeader configOverride={localConfig} />
            {activeModule === 'invoice' && renderInvoiceOrQuotation(false)}
            {activeModule === 'quotation' && renderInvoiceOrQuotation(true)}
            {activeModule === 'maintenance' && renderMaintenanceJobCard()}
            {activeModule !== 'invoice' && activeModule !== 'quotation' && activeModule !== 'maintenance' && renderOtherModule()}
            <PrintFooter configOverride={localConfig} />
          </Box>
        )}
      </Box>
    </Paper>
  );
}

function LayoutTemplateManager() {
  const { config, saving, saveConfigToServer, resetConfig } = useLayoutConfig();
  const { getBranchDetails } = useCompanyProfile();
  const branchInfo = getBranchDetails(localStorage.getItem('selectedBranch') || 'HQ');

  const [tabIndex, setTabIndex] = useState(0);
  const [localConfig, setLocalConfig] = useState(() => mergeLayoutConfig(config));
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setLocalConfig(mergeLayoutConfig(config));
  }, [config]);

  const activeModule = PREVIEW_MODULES[tabIndex]?.id || 'invoice';
  const isPosTab = activeModule === 'posThermal';
  const posCfg = { ...DEFAULT_POS_CONFIG, ...(localConfig.posConfig || {}) };

  const updateField = (key, value) => {
    setLocalConfig((prev) => ({ ...prev, [key]: value }));
    setSaved(false);
  };

  const updatePosField = (key, value) => {
    setLocalConfig((prev) => ({
      ...prev,
      posConfig: {
        ...DEFAULT_POS_CONFIG,
        ...(prev.posConfig || {}),
        [key]: value,
      },
    }));
    setSaved(false);
  };

  const handleSave = async () => {
    const result = await saveConfigToServer(localConfig);
    if (result?.success) {
      setSaved(true);
      toast.success('Layout & Print settings (including POS Thermal) saved and synced across devices!');
      setTimeout(() => setSaved(false), 3500);
    } else {
      toast.error(result?.error || 'Could not save to server; applied locally.');
    }
  };

  const handleReset = async () => {
    const factory = mergeLayoutConfig({});
    setLocalConfig(factory);
    const result = await resetConfig(true);
    if (result?.success) {
      toast.info('Layout & Print settings reset to factory defaults.');
    }
    setSaved(false);
  };

  return (
    <Grid container spacing={3} alignItems="flex-start">
      {/* Left Column: Controls (Switches cleanly between A4/A5 Controls and Isolated POS Thermal Controls) */}
      <Grid item xs={12} lg={5}>
        <Box sx={{ mb: 2 }}>
          <Typography variant="h6" fontWeight={800} color="#30368a">
            Layout &amp; Print Template Manager
          </Typography>
          <Typography variant="caption" color="text.secondary">
            Saved per-company in MongoDB and synced automatically across Web, Desktop (.exe), and Android (.apk) for all 12 printable modules.
          </Typography>
        </Box>

        {saved && (
          <Alert icon={<CheckCircleIcon fontSize="inherit" />} severity="success" sx={{ mb: 2, borderRadius: 2 }}>
            Template settings saved and applied across all printable modules.
          </Alert>
        )}

        {isPosTab ? (
          <>
            <Alert severity="info" sx={{ mb: 2, borderRadius: 2, fontSize: '0.8rem' }}>
              <strong>Isolated POS Thermal Settings (Rule 37):</strong> Changes here apply strictly to thermal POS receipts (`SellShopInvoiceView`) and are completely isolated from A4/A5 page sizes &amp; margins.
            </Alert>

            <Paper variant="outlined" sx={{ p: 2, mb: 2, borderRadius: 2.5, bgcolor: '#f8fafc' }}>
              <Typography variant="subtitle2" fontWeight={700} color="#30368a" sx={{ mb: 1.5 }}>
                1. Thermal Roll Paper Width &amp; Font Size
              </Typography>
              <Typography variant="caption" fontWeight={700} color="#475569" display="block" sx={{ mb: 0.5 }}>
                Receipt Paper Width
              </Typography>
              <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
                {['80mm', '58mm'].map((w) => (
                  <Button
                    key={w}
                    size="small"
                    variant={posCfg.paperWidth === w ? 'contained' : 'outlined'}
                    onClick={() => updatePosField('paperWidth', w)}
                    sx={{
                      flex: 1,
                      fontWeight: 700,
                      bgcolor: posCfg.paperWidth === w ? '#30368a' : '#fff',
                    }}
                  >
                    {w} Thermal Roll
                  </Button>
                ))}
              </Box>

              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography variant="caption" fontWeight={700} color="#1e293b">
                  Thermal Font Size
                </Typography>
                <Typography variant="caption" fontWeight={800} color="#30368a">
                  {parseNum(posCfg.posFontSize, 9.5)}px
                </Typography>
              </Box>
              <input
                type="range"
                min={7.5}
                max={13}
                step={0.5}
                value={parseNum(posCfg.posFontSize, 9.5)}
                onChange={(e) => updatePosField('posFontSize', `${Number(e.target.value)}px`)}
                style={{ width: '100%', accentColor: '#30368a', cursor: 'pointer' }}
              />
            </Paper>

            <Paper variant="outlined" sx={{ p: 2, mb: 2.5, borderRadius: 2.5, bgcolor: '#f8fafc' }}>
              <Typography variant="subtitle2" fontWeight={700} color="#30368a" sx={{ mb: 1 }}>
                2. POS Receipt Elements
              </Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', mb: 1.5 }}>
                {[
                  ['showLogo', 'Show Company Logo at Top of Receipt'],
                  ['showAddress', 'Show RCCM, ID NAT & Street Address'],
                  ['showPhone', 'Show Company Phone Number'],
                  ['showFooterThankYou', 'Show Footer Thank-You / Policy Line'],
                ].map(([key, label]) => (
                  <FormControlLabel
                    key={key}
                    control={
                      <Switch
                        size="small"
                        checked={Boolean(posCfg[key])}
                        onChange={(e) => updatePosField(key, e.target.checked)}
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

              <TextField
                label="POS Receipt Footer Text"
                size="small"
                multiline
                rows={2}
                fullWidth
                value={posCfg.posFooterText || ''}
                onChange={(e) => updatePosField('posFooterText', e.target.value)}
                sx={{ bgcolor: '#fff' }}
              />
            </Paper>
          </>
        ) : (
          <>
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
                const currentPx = parseNum(localConfig[key], min);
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
                      value={parseNum(localConfig[key], 10)}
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
          </>
        )}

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

      {/* Right Column: Sticky Real Module Previews (All 12 Tabs including POS Thermal) */}
      <Grid item xs={12} lg={7}>
        <Box sx={{ position: { lg: 'sticky' }, top: { lg: 80 } }}>
          <LiveDocumentPreview
            tabIndex={tabIndex}
            setTabIndex={setTabIndex}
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
