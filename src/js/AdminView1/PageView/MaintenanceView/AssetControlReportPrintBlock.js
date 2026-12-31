import React from 'react';
import dayjs from 'dayjs';
import PrintHeader from '../../../component/PrintHeader';

/**
 * Reusable printable & screen-preview Asset Control Schedule block.
 * Matches the Maintenance Information Asset Control Report layout cleanly
 * and supports both `asTableBody` (inside `<table className="invoicedetails">`)
 * and standalone `<div>` rendering (`previewMode` / standard view).
 */
export function AssetControlReportPrintBlock({
  report,
  branchId = '',
  customerName = '',
  defaultDate = null,
  defaultRefNo = '',
  defaultTechnician = '',
  asTableBody = false,
  previewMode = false,
}) {
  if (!report || typeof report !== 'object') return null;
  const units = Array.isArray(report.units) ? report.units : [];
  if (units.length === 0) return null;

  const deepCount = units.filter((u) => u && u.deepCleaning).length;
  const softCount = units.filter((u) => u && u.softCleaning).length;
  const corrCount = units.filter((u) => u && u.correctiveMaintenance).length;
  const reactCount = units.filter((u) => u && u.reactiveMaintenance).length;

  const resolvedCustomer =
    typeof customerName === 'object' && customerName !== null
      ? (customerName.customerName || customerName.Customer || customerName.name || '')
      : String(customerName || '');

  const visitDateVal = report.dateOfVisit || defaultDate;
  const formattedVisitDate = visitDateVal && dayjs(visitDateVal).isValid()
    ? dayjs(visitDateVal).format('DD/MM/YYYY')
    : '-';

  const content = (
    <div
      style={{
        pageBreakBefore: previewMode ? 'auto' : 'always',
        breakBefore: previewMode ? 'auto' : 'page',
        marginTop: '30px',
        paddingTop: '20px',
        borderTop: '2px dashed #94a3b8',
      }}
    >
      <PrintHeader branchId={branchId || ''} />

      <div
        style={{
          backgroundColor: '#1e3a8a',
          color: 'white',
          padding: '10px 14px',
          textAlign: 'center',
          fontWeight: 'bold',
          fontSize: '15px',
          letterSpacing: '0.8px',
          borderRadius: '4px',
          margin: '15px 0',
        }}
      >
        GLOBAL GATE GENERAL SERVICES - ASSET CONTROL SCHEDULE
      </div>

      {/* Header Matrix */}
      <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '15px', fontSize: '12px' }}>
        <tbody>
          <tr>
            <td style={{ border: '1px solid black', backgroundColor: '#f1f5f9', fontWeight: 'bold', padding: '5px 8px', width: '20%' }}>
              PREPARED BY / CLIENT:
            </td>
            <td style={{ border: '1px solid black', padding: '5px 8px', width: '30%' }}>
              {report.preparedBy || resolvedCustomer || '-'}
            </td>
            <td style={{ border: '1px solid black', backgroundColor: '#f1f5f9', fontWeight: 'bold', padding: '5px 8px', width: '20%' }}>
              DATE OF VISIT:
            </td>
            <td style={{ border: '1px solid black', padding: '5px 8px', width: '30%' }}>
              {formattedVisitDate}
            </td>
          </tr>
          <tr>
            <td style={{ border: '1px solid black', backgroundColor: '#f1f5f9', fontWeight: 'bold', padding: '5px 8px' }}>
              REF NO:
            </td>
            <td style={{ border: '1px solid black', padding: '5px 8px' }}>
              {report.refNo || defaultRefNo || '-'}
            </td>
            <td style={{ border: '1px solid black', backgroundColor: '#f1f5f9', fontWeight: 'bold', padding: '5px 8px' }}>
              SUBJECT:
            </td>
            <td style={{ border: '1px solid black', padding: '5px 8px' }}>
              {report.subject || 'Assets Report'}
            </td>
          </tr>
          <tr>
            <td style={{ border: '1px solid black', backgroundColor: '#f1f5f9', fontWeight: 'bold', padding: '5px 8px' }}>
              TECHNICIAN:
            </td>
            <td colSpan={3} style={{ border: '1px solid black', padding: '5px 8px' }}>
              {report.technicianName || defaultTechnician || '-'}
            </td>
          </tr>
        </tbody>
      </table>

      {/* Units Schedule Table */}
      <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '15px', fontSize: '10px' }}>
        <thead>
          <tr style={{ backgroundColor: '#1e293b', color: 'white', textAlign: 'center' }}>
            <th style={{ border: '1px solid black', padding: '5px 2px', width: '25px' }}>#</th>
            <th style={{ border: '1px solid black', padding: '5px 4px', width: '90px' }}>ITEM TYPE</th>
            <th style={{ border: '1px solid black', padding: '5px 4px', width: '80px' }}>BRAND</th>
            <th style={{ border: '1px solid black', padding: '5px 4px', width: '80px' }}>MODEL NO</th>
            <th style={{ border: '1px solid black', padding: '5px 4px', width: '80px' }}>SERIAL NO</th>
            <th style={{ border: '1px solid black', padding: '5px 4px', width: '80px' }}>DATE OF VISIT</th>
            <th style={{ border: '1px solid black', padding: '5px 4px', width: '75px' }}>LOCATION</th>
            <th style={{ border: '1px solid black', padding: '5px 4px', width: '75px' }}>REPAIR HIST.</th>
            <th style={{ border: '1px solid black', padding: '5px 2px', width: '40px' }}>DEEP</th>
            <th style={{ border: '1px solid black', padding: '5px 2px', width: '40px' }}>SOFT</th>
            <th style={{ border: '1px solid black', padding: '5px 2px', width: '40px' }}>CORR.</th>
            <th style={{ border: '1px solid black', padding: '5px 2px', width: '40px' }}>REACT.</th>
            <th style={{ border: '1px solid black', padding: '5px 4px' }}>CLEANING NOTES</th>
          </tr>
        </thead>
        <tbody>
          {units.map((unit, idx) => (
            <tr key={unit.idRow || idx} style={{ backgroundColor: idx % 2 === 0 ? 'white' : '#f8fafc' }}>
              <td style={{ border: '1px solid black', textAlign: 'center', padding: '4px 2px', fontWeight: 'bold' }}>{idx + 1}</td>
              <td style={{ border: '1px solid black', padding: '4px', fontWeight: '500' }}>{unit.itemType || '-'}</td>
              <td style={{ border: '1px solid black', padding: '4px' }}>{unit.brand || '-'}</td>
              <td style={{ border: '1px solid black', padding: '4px' }}>{unit.modelNo || '-'}</td>
              <td style={{ border: '1px solid black', padding: '4px', fontFamily: 'monospace' }}>{unit.serialNo || '-'}</td>
              <td style={{ border: '1px solid black', textAlign: 'center', padding: '4px' }}>{unit.dateOfVisit || unit.dateOfPurchase || '-'}</td>
              <td style={{ border: '1px solid black', padding: '4px' }}>{unit.location || '-'}</td>
              <td style={{ border: '1px solid black', padding: '4px' }}>{unit.repairHistory || 'N/A'}</td>
              <td style={{ border: '1px solid black', textAlign: 'center', padding: '4px', color: unit.deepCleaning ? '#166534' : '#94a3b8', fontWeight: 'bold' }}>
                {unit.deepCleaning ? '✓' : '-'}
              </td>
              <td style={{ border: '1px solid black', textAlign: 'center', padding: '4px', color: unit.softCleaning ? '#1e40af' : '#94a3b8', fontWeight: 'bold' }}>
                {unit.softCleaning ? '✓' : '-'}
              </td>
              <td style={{ border: '1px solid black', textAlign: 'center', padding: '4px', color: unit.correctiveMaintenance ? '#b45309' : '#94a3b8', fontWeight: 'bold' }}>
                {unit.correctiveMaintenance ? '✓' : '-'}
              </td>
              <td style={{ border: '1px solid black', textAlign: 'center', padding: '4px', color: unit.reactiveMaintenance ? '#b91c1c' : '#94a3b8', fontWeight: 'bold' }}>
                {unit.reactiveMaintenance ? '✓' : '-'}
              </td>
              <td style={{ border: '1px solid black', padding: '4px', fontSize: '9.5px' }}>{unit.cleaningHistory || '-'}</td>
            </tr>
          ))}
          <tr style={{ backgroundColor: '#f1f5f9', fontWeight: 'bold', borderTop: '2px solid black' }}>
            <td colSpan={8} style={{ border: '1px solid black', padding: '6px 8px', textAlign: 'right' }}>
              TOTAL UNITS AUDITED: {units.length}
            </td>
            <td style={{ border: '1px solid black', textAlign: 'center', padding: '6px 2px', color: '#166534' }}>{deepCount}</td>
            <td style={{ border: '1px solid black', textAlign: 'center', padding: '6px 2px', color: '#1e40af' }}>{softCount}</td>
            <td style={{ border: '1px solid black', textAlign: 'center', padding: '6px 2px', color: '#b45309' }}>{corrCount}</td>
            <td style={{ border: '1px solid black', textAlign: 'center', padding: '6px 2px', color: '#b91c1c' }}>{reactCount}</td>
            <td style={{ border: '1px solid black', padding: '6px 8px', fontSize: '9.5px' }}>
              Deep: {deepCount} | Soft: {softCount} | Corr: {corrCount} | React: {reactCount}
            </td>
          </tr>
        </tbody>
      </table>

      {/* Notes */}
      {report.notes && (
        <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '20px', fontSize: '11px' }}>
          <thead>
            <tr style={{ backgroundColor: '#f1f5f9' }}>
              <th style={{ border: '1px solid black', textAlign: 'left', padding: '5px 8px' }}>GENERAL NOTES & OBSERVATIONS</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td style={{ border: '1px solid black', padding: '8px', minHeight: '40px', whiteSpace: 'pre-wrap' }}>
                {report.notes}
              </td>
            </tr>
          </tbody>
        </table>
      )}

      {/* Signatures */}
      <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '30px', fontSize: '11px' }}>
        <tbody>
          <tr>
            <td style={{ width: '33%', textAlign: 'center', padding: '10px', verticalAlign: 'top' }}>
              <div style={{ borderBottom: '1px solid black', height: '40px', marginBottom: '5px' }}></div>
              <strong>PREPARED BY:</strong>
              <div>{report.preparedBy || 'Global Gate Admin'}</div>
            </td>
            <td style={{ width: '33%', textAlign: 'center', padding: '10px', verticalAlign: 'top' }}>
              <div style={{ borderBottom: '1px solid black', height: '40px', marginBottom: '5px' }}></div>
              <strong>TECHNICIAN SIGNATURE:</strong>
              <div>{report.technicianName || defaultTechnician || 'Lead Technician'}</div>
            </td>
            <td style={{ width: '33%', textAlign: 'center', padding: '10px', verticalAlign: 'top' }}>
              <div style={{ borderBottom: '1px solid black', height: '40px', marginBottom: '5px' }}></div>
              <strong>CLIENT REPRESENTATIVE & STAMP:</strong>
              <div>{resolvedCustomer || 'Authorized Signatory'}</div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  );

  if (asTableBody) {
    return (
      <tbody>
        <tr>
          <td>{content}</td>
        </tr>
      </tbody>
    );
  }

  return content;
}

export default AssetControlReportPrintBlock;
