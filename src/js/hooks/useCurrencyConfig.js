import { useMemo, useCallback } from 'react';
import useCompanyProfile from './useCompanyProfile';
import {
  normalizeCurrencyConfig,
  formatPrimaryAmount,
  formatSecondaryAmount,
  formatDocumentPrimaryAmount,
  formatDocumentSecondaryAmount,
} from '../utils/currencyUtils';

/**
 * React hook providing the active tenant's dynamic dual-currency configuration
 * and memoized formatters (Rule 225 / SaaS Phase 1C).
 */
export default function useCurrencyConfig() {
  const { profileData, loading, refetch } = useCompanyProfile();

  const currencyConfig = useMemo(
    () => normalizeCurrencyConfig(profileData?.currencyConfig),
    [profileData?.currencyConfig]
  );

  const formatPrimary = useCallback(
    (val) => formatPrimaryAmount(val, currencyConfig),
    [currencyConfig]
  );

  const formatSecondary = useCallback(
    (val) => formatSecondaryAmount(val, currencyConfig),
    [currencyConfig]
  );

  const formatDocPrimary = useCallback(
    (val, doc) => formatDocumentPrimaryAmount(val, doc, currencyConfig),
    [currencyConfig]
  );

  const formatDocSecondary = useCallback(
    (val, doc) => formatDocumentSecondaryAmount(val, doc, currencyConfig),
    [currencyConfig]
  );

  return {
    currencyConfig,
    primary: currencyConfig.primary,
    secondary: currencyConfig.secondary,
    enableDualCurrency: currencyConfig.enableDualCurrency,
    rateLabels: currencyConfig.rateLabels,
    formatPrimary,
    formatSecondary,
    formatDocPrimary,
    formatDocSecondary,
    loading,
    refetch,
  };
}
