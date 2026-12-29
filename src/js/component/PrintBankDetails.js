import React from 'react';
import useCompanyProfile from '../hooks/useCompanyProfile';

/**
 * Reusable dynamic Bank & Mobile Money Payout Details block (Rule 224 / SaaS Phase 1B).
 * Pulls live per-tenant bank & mobile money configuration from Company Profile
 * with zero hardcoded company/bank defaults.
 */
export default function PrintBankDetails({
  branchId = '',
  labels = {},
  compact = false,
  style = {},
}) {
  const { getBranchDetails } = useCompanyProfile();
  const info = (getBranchDetails ? getBranchDetails(branchId) : null) || {};

  const bankLabel = labels.bank || 'Bank';
  const entitledLabel = labels.entitled || 'Entitled';
  const accountLabel = labels.bankAccount || 'Bank Account';
  const swiftLabel = labels.codeSwift || 'Code Swift';

  const hasBank = Boolean(info.bankName || info.bankAccount || info.codeSwift);
  const mmList = Array.isArray(info.mobileMoneyDetails)
    ? info.mobileMoneyDetails.filter((m) => m && (m.provider || m.accountNumber))
    : [];

  if (!hasBank && mmList.length === 0) {
    return null;
  }

  return (
    <div style={{ lineHeight: compact ? 1.3 : 1.45, ...style }}>
      {hasBank && (
        <>
          {info.bankName && (
            <div><strong>{bankLabel}:</strong> {info.bankName}</div>
          )}
          {info.entitled && (
            <div><strong>{entitledLabel}:</strong> {info.entitled}</div>
          )}
          {info.bankAccount && (
            <div><strong>{accountLabel}:</strong> {info.bankAccount}</div>
          )}
          {info.codeSwift && (
            <div><strong>{swiftLabel}:</strong> {info.codeSwift}</div>
          )}
        </>
      )}
      {mmList.map((mm, idx) => (
        <div key={idx}>
          <strong>{mm.provider || 'Mobile Money'}:</strong>{' '}
          {[mm.accountName, mm.accountNumber].filter(Boolean).join(' — ')}
        </div>
      ))}
    </div>
  );
}
