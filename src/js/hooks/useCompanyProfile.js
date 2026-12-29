import { useState, useEffect, useCallback } from 'react';
import { cachedGet, invalidateCache } from '../utils/apiCache';
import { ENDPOINT_URL } from '../apiConfig';
import { normalizeImageSrc } from '../utils/imageSrcUtils';

const COMPANY_PROFILE_EVENT = 'gg-company-profile-updated';

const DEFAULT_TAX_CONFIG = {
  enabled: true,
  label: 'TVA',
  defaultRate: 16,
  defaultMode: 'excluded',
};

const NEUTRAL_EMPTY_PROFILE = {
  companyName: '',
  logo: '',
  rccm: '',
  natId: '',
  registrationFields: [],
  taxConfig: { ...DEFAULT_TAX_CONFIG },
  address: '',
  province: '',
  country: '',
  phone: '',
  phones: [],
  email: '',
  website: '',
  bankName: '',
  entitled: '',
  bankAccount: '',
  codeSwift: '',
  mobileMoneyDetails: [],
  termsCondition: '',
  layoutConfig: {},
};

/**
 * Formats custom registrationFields (up to 4) into clean printable header lines,
 * with automatic backward-compatible fallback to legacy `rccm` / `natId` fields
 * and prefix deduplication (e.g. "RCCM RCM ..." -> "RCCM ...").
 */
export function resolveRegistrationLines(branchInfo) {
  if (!branchInfo) return [];
  const custom = Array.isArray(branchInfo.registrationFields) ? branchInfo.registrationFields : [];
  if (custom.length > 0) {
    return custom
      .slice(0, 4)
      .map((f) => {
        const label = String(f?.label || '').trim();
        let value = String(f?.value || '').trim();
        if (!label && !value) return '';
        if (label && value) {
          const escaped = label.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
          const prefixRe = new RegExp(`^${escaped}\\s+`, 'i');
          if (prefixRe.test(value)) return value;
          if (/^rccm$/i.test(label)) {
            value = value.replace(/^(?:r(?:c)?cm\s+)+/i, '').trim();
            return value ? `RCCM ${value}` : '';
          }
          if (/^id\s*nat$/i.test(label)) {
            value = value.replace(/^(?:id\s*nat\s+)+/i, '').trim();
            return value ? `ID NAT ${value}` : '';
          }
          return `${label}: ${value}`;
        }
        return value || label;
      })
      .filter(Boolean);
  }

  const lines = [];
  const rccmVal = String(branchInfo.rccm || '').trim();
  if (rccmVal) {
    const clean = rccmVal.replace(/^(?:r(?:c)?cm\s+)+/i, '').trim();
    if (clean) lines.push(`RCCM ${clean}`);
  }
  const natVal = String(branchInfo.natId || '').trim();
  if (natVal) {
    const clean = natVal.replace(/^(?:id\s*nat\s+)+/i, '').trim();
    if (clean) lines.push(`ID NAT ${clean}`);
  }
  return lines;
}

export function broadcastCompanyProfileUpdated(profile) {
  invalidateCache('/companyProfile');
  window.dispatchEvent(new CustomEvent(COMPANY_PROFILE_EVENT, { detail: profile || null }));
}

const useCompanyProfile = () => {
  const [profileData, setProfileData] = useState(NEUTRAL_EMPTY_PROFILE);
  const [loading, setLoading] = useState(false);

  const fetchProfile = useCallback(async (force = false) => {
    try {
      if (force) invalidateCache('/companyProfile');
      const res = await cachedGet(`${ENDPOINT_URL}/companyProfile`);
      if (res.data && res.data.data && res.data.data.length > 0) {
        setProfileData(res.data?.data?.[0]);
      }
    } catch (error) {
      console.error('Error fetching company profile:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  useEffect(() => {
    const handleUpdate = (e) => {
      if (e?.detail && typeof e.detail === 'object') {
        setProfileData(e.detail);
      } else {
        fetchProfile(true);
      }
    };
    window.addEventListener(COMPANY_PROFILE_EVENT, handleUpdate);
    return () => window.removeEventListener(COMPANY_PROFILE_EVENT, handleUpdate);
  }, [fetchProfile]);

  const getBranchDetails = (branchId) => {
    const base = profileData || NEUTRAL_EMPTY_PROFILE;

    const cleanHqLogo = normalizeImageSrc(base.logo);
    const taxCfg = {
      enabled: base.taxConfig?.enabled !== false,
      label: String(base.taxConfig?.label || DEFAULT_TAX_CONFIG.label).trim() || DEFAULT_TAX_CONFIG.label,
      defaultRate: Number.isFinite(Number(base.taxConfig?.defaultRate))
        ? Number(base.taxConfig.defaultRate)
        : DEFAULT_TAX_CONFIG.defaultRate,
      defaultMode: base.taxConfig?.defaultMode === 'included' ? 'included' : 'excluded',
    };

    const hqDetails = {
      companyName: base.companyName || '',
      logo: cleanHqLogo,
      rccm: base.rccm || '',
      natId: base.natId || '',
      registrationFields: Array.isArray(base.registrationFields) ? base.registrationFields : [],
      taxConfig: taxCfg,
      address: base.address || '',
      province: base.province || '',
      country: base.country || '',
      phone: base.phone || '',
      phones: Array.isArray(base.phones) ? base.phones : [],
      email: base.email || '',
      website: base.website || '',
      bankName: base.bankName || '',
      entitled: base.entitled || base.companyName || '',
      bankAccount: base.bankAccount || '',
      codeSwift: base.codeSwift || '',
      mobileMoneyDetails: Array.isArray(base.mobileMoneyDetails) ? base.mobileMoneyDetails : [],
      termsCondition: base.termsCondition || '',
      layoutConfig: base.layoutConfig || {},
    };

    if (branchId && branchId !== 'HQ' && base.branches) {
      const branch = base.branches.find((b) => b.branchId === branchId);
      if (branch) {
        const cleanBranchLogo = normalizeImageSrc(branch.logo);
        return {
          ...hqDetails,
          companyName: branch.companyName || hqDetails.companyName,
          logo: cleanBranchLogo || hqDetails.logo,
          rccm: branch.rccm || hqDetails.rccm,
          natId: branch.natId || hqDetails.natId,
          registrationFields:
            Array.isArray(branch.registrationFields) && branch.registrationFields.length > 0
              ? branch.registrationFields
              : hqDetails.registrationFields,
          address: branch.address || hqDetails.address,
          province: branch.province || hqDetails.province,
          country: branch.country || hqDetails.country,
          phone: branch.phone || hqDetails.phone,
          email: branch.email || hqDetails.email,
          website: branch.website || hqDetails.website,
        };
      }
    }

    return hqDetails;
  };

  const taxConfig = {
    enabled: profileData?.taxConfig?.enabled !== false,
    label: String(profileData?.taxConfig?.label || DEFAULT_TAX_CONFIG.label).trim() || DEFAULT_TAX_CONFIG.label,
    defaultRate: Number.isFinite(Number(profileData?.taxConfig?.defaultRate))
      ? Number(profileData.taxConfig.defaultRate)
      : DEFAULT_TAX_CONFIG.defaultRate,
    defaultMode: profileData?.taxConfig?.defaultMode === 'included' ? 'included' : 'excluded',
  };

  return { profileData, loading, getBranchDetails, taxConfig, refetch: fetchProfile };
};

export default useCompanyProfile;
