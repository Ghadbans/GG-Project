import React from 'react';
import { Grid, Divider, FormControlLabel, Checkbox, Typography, TextField } from '@mui/material';
import dayjs from 'dayjs';
import PrintHeader from './PrintHeader';
import useCompanyProfile from '../hooks/useCompanyProfile';

export function buildDefaultCoverLetter(companyName = '') {
  const brand = String(companyName || '').trim() || 'our company';
  return `Dear Valued Customer,

Thank you for giving us the opportunity to provide you with this document for your project.

At ${brand}, we pride ourselves on delivering high-quality services and materials tailored to meet your specific needs. Our team has carefully reviewed your requirements, and we are confident that the proposed solution offers the best value and technical excellence.

We remain at your disposal for any further information or clarification you may require. We look forward to continuing our collaboration.

Best regards,

${companyName ? `The ${companyName} Team` : 'The Management Team'}`;
}

export const DEFAULT_COVER_LETTER = buildDefaultCoverLetter('');

/**
 * Reusable Cover Letter Editor (Rule 191)
 * Renders the "COVER LETTER (Optional)" divider, an optional attach/print checkbox,
 * and an editable multiline text area when enabled.
 */
export function CoverLetterEditor({
  includeLetter,
  setIncludeLetter,
  attachedLetter,
  setAttachedLetter,
  documentLabel = 'Document',
  checkboxLabel
}) {
  const { profileData } = useCompanyProfile();
  const resolvedLabel =
    checkboxLabel || `Attach / Print Optional Cover Letter for this ${documentLabel}`;

  const handleToggle = (checked) => {
    setIncludeLetter(checked);
    if (checked && (!attachedLetter || !String(attachedLetter).trim())) {
      setAttachedLetter(buildDefaultCoverLetter(profileData?.companyName || ''));
    }
  };

  return (
    <>
      <Grid item xs={12} sx={{ mt: 2, mb: 1 }}>
        <Divider orientation="horizontal" flexItem sx={{ fontWeight: 'bold' }}>
          COVER LETTER (Optional)
        </Divider>
      </Grid>
      <Grid item xs={12}>
        <FormControlLabel
          control={
            <Checkbox
              checked={Boolean(includeLetter)}
              onChange={(e) => handleToggle(e.target.checked)}
              sx={{ color: '#30368a', '&.Mui-checked': { color: '#30368a' } }}
            />
          }
          label={
            <Typography sx={{ fontWeight: 'bold', color: '#30368a' }}>
              {resolvedLabel}
            </Typography>
          }
        />
      </Grid>
      {Boolean(includeLetter) && (
        <Grid item xs={12}>
          <TextField
            id="attachedLetter"
            name="attachedLetter"
            multiline
            rows={8}
            value={attachedLetter || ''}
            label="Cover Letter Content"
            onChange={(e) => setAttachedLetter(e.target.value)}
            sx={{ width: '100%', backgroundColor: 'white' }}
            placeholder={`Write a professional cover letter for this ${documentLabel.toLowerCase()}...`}
          />
        </Grid>
      )}
    </>
  );
}

function resolveCustomerField(customerObj, keys) {
  if (!customerObj) return '';
  if (typeof customerObj === 'string') return keys.includes('customerName') ? customerObj : '';
  for (const k of keys) {
    if (customerObj[k] && typeof customerObj[k] === 'string' && customerObj[k].trim()) {
      return customerObj[k].trim();
    }
  }
  return '';
}

/**
 * Reusable Cover Letter Print / Preview Block (Rule 191)
 * Renders as a dedicated A4 page (`pageBreakBefore: 'always'`) in print tables/divs
 * or as a styled screen preview card.
 */
export function CoverLetterPrintBlock({
  branchId = '',
  date,
  customerName,
  subjectLine,
  attachedLetter,
  asTableBody = false,
  previewMode = false
}) {
  const { getBranchDetails } = useCompanyProfile();
  const branchInfo = (getBranchDetails ? getBranchDetails(branchId) : null) || {};
  const letterText = typeof attachedLetter === 'string' ? attachedLetter.trim() : '';
  if (!letterText) return null;

  const clientName = resolveCustomerField(customerName, ['customerName', 'Customer', 'companyName', 'name']).toUpperCase();
  const billingAddress = resolveCustomerField(customerName, ['billingAddress', 'address']).toUpperCase();
  const billingCity = resolveCustomerField(customerName, ['billingCity', 'city']).toUpperCase();
  const formattedDate = date ? dayjs(date).format('DD MMMM YYYY') : dayjs().format('DD MMMM YYYY');

  const innerContent = (
    <div
      style={
        previewMode
          ? {
              marginTop: '30px',
              borderTop: '1px dashed #ccc',
              paddingTop: '24px',
              backgroundColor: 'white'
            }
          : {
              padding: '2px 24px',
              display: 'flex',
              flexDirection: 'column',
              backgroundColor: 'white'
            }
      }
    >
      <div
        style={
          previewMode
            ? {
                padding: '20px',
                border: '1px solid #eee',
                borderRadius: '8px',
                boxShadow: '0 2px 10px rgba(0,0,0,0.05)'
              }
            : {}
        }
      >
        <div
          style={{
            borderBottom: '2px solid #30368a',
            paddingBottom: '6px',
            marginBottom: '8px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center'
          }}
        >
          <PrintHeader branchId={branchId || ''} />
        </div>

        <div style={{ textAlign: 'right', marginBottom: '6px' }}>
          <p style={{ fontSize: '98%', margin: 0 }}>
            {branchInfo.province ? `${branchInfo.province}, ` : ''}{formattedDate}
          </p>
        </div>

        <div style={{ marginBottom: '6px' }}>
          {clientName && (
            <p style={{ fontSize: '100%', fontWeight: 'bold', margin: '0 0 1px' }}>
              To: {clientName}
            </p>
          )}
          {billingAddress && <p style={{ fontSize: '95%', margin: 0 }}>{billingAddress}</p>}
          {billingCity && <p style={{ fontSize: '95%', margin: 0 }}>{billingCity}</p>}
        </div>

        {subjectLine && (
          <div style={{ marginBottom: '8px' }}>
            <p
              style={{
                fontSize: '102%',
                fontWeight: 'bold',
                textDecoration: 'underline',
                color: '#30368a',
                margin: 0
              }}
            >
              Subject: {subjectLine}
            </p>
          </div>
        )}

        <div
          style={{
            whiteSpace: 'pre-wrap',
            lineHeight: '1.35',
            fontSize: '96%',
            color: '#222',
            textAlign: 'justify',
            fontFamily: 'serif'
          }}
        >
          {letterText}
        </div>

        <div style={{ marginTop: '12px', paddingTop: '4px', textAlign: 'right', pageBreakInside: 'avoid', breakInside: 'avoid' }}>
          <p style={{ fontWeight: 'bold', fontSize: '100%', margin: '0 0 1px' }}>The Management</p>
          {branchInfo.companyName && (
            <p style={{ color: '#30368a', fontWeight: 'bold', fontSize: '100%', margin: 0 }}>{branchInfo.companyName}</p>
          )}
        </div>
      </div>
    </div>
  );

  if (asTableBody) {
    return (
      <tbody style={{ pageBreakBefore: 'always', breakBefore: 'page' }}>
        <tr>
          <td>{innerContent}</td>
        </tr>
      </tbody>
    );
  }

  return (
    <div style={previewMode ? {} : { pageBreakBefore: 'always', breakBefore: 'page' }}>
      {innerContent}
    </div>
  );
}

export default CoverLetterEditor;
