import React from 'react';
import useCompanyProfile from '../hooks/useCompanyProfile';
import useLayoutConfig from '../hooks/useLayoutConfig';
import EmailIcon from '@mui/icons-material/Email';
import PhoneIcon from '@mui/icons-material/Phone';
import WebIcon from '@mui/icons-material/Web';

const PrintFooter = ({ branchId, configOverride }) => {
  const { getBranchDetails } = useCompanyProfile();
  const { config: liveConfig } = useLayoutConfig();
  const cfg = configOverride ? { ...liveConfig, ...configOverride } : liveConfig;

  const branchInfo = (getBranchDetails ? getBranchDetails(branchId) : null) || {};

  const email = branchInfo.email || '';
  const allPhones = [
    branchInfo.phone,
    ...(Array.isArray(branchInfo.phones) ? branchInfo.phones : []),
  ]
    .map((p) => String(p || '').trim())
    .filter(Boolean);
  const phoneDisplay = [...new Set(allPhones)].join(' / ');
  const website = branchInfo.website || '';
  const accentColor = cfg['--print-accent-color'] || '#d1d5db';

  if (!email && !phoneDisplay && !website) {
    return null;
  }

  return (
    <section
      className="avoid-page-break"
      style={{
        width: '100%',
        borderTop: `1.5px solid ${accentColor}`,
        marginTop: '12px',
        paddingTop: '6px',
        justifyContent: 'center',
        display: 'flex',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '16px',
        backgroundColor: 'transparent',
        fontSize: '9px',
        color: '#4b5563',
      }}
    >
      {email && (
        <p style={{ display: 'flex', gap: '4px', alignItems: 'center', margin: 0 }}>
          <span><EmailIcon sx={{ fontSize: '13px', color: accentColor }} /></span>
          <span>{email}</span>
        </p>
      )}
      {phoneDisplay && (
        <p style={{ display: 'flex', gap: '4px', alignItems: 'center', margin: 0 }}>
          <span><PhoneIcon sx={{ fontSize: '13px', color: accentColor }} /></span>
          <span>{phoneDisplay}</span>
        </p>
      )}
      {website && (
        <p style={{ display: 'flex', gap: '4px', alignItems: 'center', margin: 0 }}>
          <span><WebIcon sx={{ fontSize: '13px', color: accentColor }} /></span>
          <span>{website}</span>
        </p>
      )}
    </section>
  );
};

export default PrintFooter;
