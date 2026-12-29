import React from 'react';
import { normalizeImageSrc } from '../utils/imageSrcUtils';
import useCompanyProfile, { resolveRegistrationLines } from '../hooks/useCompanyProfile';
import useLayoutConfig from '../hooks/useLayoutConfig';
import defaultLogo from '../img/images.png';

const PrintHeader = ({ branchId, fontSize, marginTop, configOverride }) => {
  const { getBranchDetails } = useCompanyProfile();
  const { config: liveConfig } = useLayoutConfig();
  const cfg = configOverride ? { ...liveConfig, ...configOverride } : liveConfig;

  const branchInfo = (getBranchDetails ? getBranchDetails(branchId) : null) || {};
  const registrationLines = resolveRegistrationLines(branchInfo);

  const safeLogo = normalizeImageSrc(branchInfo.logo);
  const logoSrc = safeLogo && safeLogo.length > 20 ? safeLogo : defaultLogo;

  const logoWidth = cfg['--header-logo-width'] || '210px';
  const logoAlign = cfg['--header-logo-alignment'] || 'left';
  const textAlign = logoAlign === 'center'
    ? 'center'
    : (cfg['--header-text-alignment'] || (logoAlign === 'right' ? 'left' : 'right'));
  const accentColor = cfg['--print-accent-color'] || '#202a5a';
  const nameSize = fontSize || cfg['--header-name-font-size'] || '12px';
  const detailsSize = cfg['--header-details-font-size'] || '9.5px';

  const logoEl = (
    <div style={{ textAlign: logoAlign === 'center' ? 'center' : undefined }}>
      <img
        src={logoSrc}
        alt="Company Logo"
        style={{
          maxHeight: '65px',
          maxWidth: logoWidth,
          objectFit: 'contain',
          margin: 0,
          float: 'none',
          display: 'inline-block',
        }}
      />
    </div>
  );

  const addressLines = [
    ...registrationLines,
    branchInfo.address,
    branchInfo.province,
    branchInfo.country,
  ].filter((v) => v && String(v).trim());

  const infoEl = (
    <address
      style={{
        textAlign,
        fontStyle: 'normal',
        marginTop: marginTop || '0',
        margin: 0,
        lineHeight: 1.35,
      }}
    >
      {branchInfo.companyName && (
        <p style={{ fontWeight: 'bold', margin: '0 0 2px', fontSize: nameSize, color: accentColor }}>
          {branchInfo.companyName}
        </p>
      )}
      {addressLines.length > 0 && (
        <p style={{ fontWeight: 'normal', margin: 0, fontSize: detailsSize, lineHeight: 1.35 }}>
          {addressLines.map((line, idx) => (
            <React.Fragment key={idx}>
              {line}
              {idx < addressLines.length - 1 && <br />}
            </React.Fragment>
          ))}
        </p>
      )}
    </address>
  );

  if (logoAlign === 'center') {
    return (
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          width: '100%',
          marginBottom: '8px',
          gap: '4px',
        }}
      >
        {logoEl}
        {infoEl}
      </div>
    );
  }

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: logoAlign === 'right' ? 'row-reverse' : 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        width: '100%',
        marginBottom: '6px',
      }}
    >
      {logoEl}
      {infoEl}
    </div>
  );
};

export default PrintHeader;
