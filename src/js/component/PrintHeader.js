import React from 'react';
import { normalizeImageSrc } from '../utils/imageSrcUtils';
import useCompanyProfile from '../hooks/useCompanyProfile';
import useLayoutConfig from '../hooks/useLayoutConfig';
import defaultLogo from '../img/images.png';

const DEFAULT_HQ = {
  companyName: 'GLOBAL GATE SARL',
  rccm: 'RCM CD/KWZ/RCCM/22-B-00317',
  natId: 'ID NAT 14-H5300N11179P',
  address: 'AVENUE SALONGO Q/INDUSTRIEL C/MANIKA',
  province: 'KOLWEZI LUALABA',
  country: 'DRC'
};

const PrintHeader = ({ branchId, fontSize, marginTop, configOverride }) => {
  const { getBranchDetails } = useCompanyProfile();
  const { config: liveConfig } = useLayoutConfig();
  const cfg = configOverride ? { ...liveConfig, ...configOverride } : liveConfig;

  const fetched = getBranchDetails ? getBranchDetails(branchId) : null;
  const branchInfo = fetched || DEFAULT_HQ;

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
      <p style={{ fontWeight: 'bold', margin: '0 0 2px', fontSize: nameSize, color: accentColor }}>
        {branchInfo.companyName || DEFAULT_HQ.companyName}
      </p>
      <p style={{ fontWeight: 'normal', margin: 0, fontSize: detailsSize, lineHeight: 1.35 }}>
        {(() => {
          const rccmVal = String(branchInfo.rccm || DEFAULT_HQ.rccm || '').trim();
          return rccmVal ? (/^r(c)?cm\b/i.test(rccmVal) ? rccmVal : `RCCM ${rccmVal}`) : '';
        })()} <br />
        {(() => {
          const natVal = String(branchInfo.natId || DEFAULT_HQ.natId || '').trim();
          return natVal ? (/^id\s*nat\b/i.test(natVal) ? natVal : `ID NAT ${natVal}`) : '';
        })()} <br />
        {branchInfo.address || DEFAULT_HQ.address} <br />
        {branchInfo.province || DEFAULT_HQ.province} <br />
        {branchInfo.country || DEFAULT_HQ.country}
      </p>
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
