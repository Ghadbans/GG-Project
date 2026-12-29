import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import defaultConfig from '../config/layout-config.json';
import { ENDPOINT_URL } from '../apiConfig';
import { cachedGet, invalidateCache } from '../utils/apiCache';

const STORAGE_KEY = 'gg-layout-config';
const UPDATE_EVENT = 'gg-layout-config-updated';

let serverSyncAttempted = false;

export const DEFAULT_POS_CONFIG = {
  paperWidth: '80mm',
  posFontSize: '9.5px',
  showLogo: false,
  showAddress: true,
  showPhone: false,
  showFooterThankYou: true,
  posFooterText: 'THANK YOU FOR YOUR VISIT. GOODS SOLD ARE NEITHER RETURNED OR EXCHANGED.',
  ...(defaultConfig.posConfig || {}),
};

export function mergeLayoutConfig(incoming) {
  const base = { ...defaultConfig, ...(incoming || {}) };
  base.posConfig = {
    ...DEFAULT_POS_CONFIG,
    ...(incoming && typeof incoming.posConfig === 'object' ? incoming.posConfig : {}),
  };
  return base;
}

export function getLayoutConfigSnapshot() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      return mergeLayoutConfig(JSON.parse(stored));
    }
  } catch (e) {
    // Corrupt localStorage — fall back to defaults
  }
  return mergeLayoutConfig({});
}

export function applyCssVariables(cfg) {
  if (!cfg || typeof document === 'undefined') return;
  Object.entries(cfg).forEach(([key, value]) => {
    if (key.startsWith('--') && value !== undefined && value !== null) {
      document.documentElement.style.setProperty(key, String(value));
    }
  });
}

/**
 * Builds a consistent @page print stylesheet for standard A4/A5 modules.
 * Note: Thermal POS receipts (SellShopInvoiceView / ReportPos) are strictly isolated (Rule 37)
 * and MUST use buildPosPrintPageStyle(posConfig) instead.
 */
export function buildPrintPageStyle(cfg, options = {}) {
  const merged = mergeLayoutConfig(cfg);
  const paper = options.paperSize || merged.paperSize || 'A4';
  const orientation = options.orientation || 'portrait';
  const top = merged.pageMarginTop || '8mm';
  const right = merged.pageMarginRight || '10mm';
  const bottom = merged.pageMarginBottom || '10mm';
  const left = merged.pageMarginLeft || '10mm';
  const extraCss = options.extraCss || '';

  return `@page { size: ${paper} ${orientation}; margin: ${top} ${right} ${bottom} ${left}; }
@media print {
  body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  .screen-only-preview { display: none !important; }
  ${extraCss}
}`;
}

/**
 * Isolated Thermal POS Receipt @page stylesheet (Rule 37 & Rule 209).
 * Reads ONLY posConfig (paperWidth, posFontSize) — NEVER A4/A5 paperSize or page margins.
 */
export function buildPosPrintPageStyle(posCfg) {
  const pos = { ...DEFAULT_POS_CONFIG, ...(posCfg || {}) };
  const fontSize = pos.posFontSize || '9.5px';
  const numericFont = parseFloat(String(fontSize).replace(/[^0-9.]/g, '')) || 9.5;
  const titleSize = `${(numericFont + 1.5).toFixed(1)}px`;
  const subSize = `${Math.max(7, numericFont - 1).toFixed(1)}px`;
  const paperWidth = pos.paperWidth === '58mm' ? '58mm' : '80mm';

  return `
    @page {
      size: auto;
      margin: 0mm !important;
    }
    @media print {
      *, *::before, *::after {
        box-sizing: border-box !important;
        margin: 0;
        padding: 0;
      }
      html, body {
        width: ${paperWidth} !important;
        max-width: 100% !important;
        margin: 0 !important;
        padding: 1mm 2mm !important;
        background: #ffffff !important;
        -webkit-print-color-adjust: exact !important;
        print-color-adjust: exact !important;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif !important;
        font-size: ${fontSize} !important;
        line-height: 1.15 !important;
        color: #000000 !important;
      }
      .pos-receipt-table, table {
        width: 100% !important;
        max-width: 100% !important;
        margin: 0 auto !important;
        border-collapse: collapse !important;
        font-size: ${fontSize} !important;
        line-height: 1.15 !important;
        color: #000000 !important;
      }
      th, td {
        padding: 1.5px 2px !important;
        font-size: ${fontSize} !important;
        line-height: 1.15 !important;
        color: #000000 !important;
        vertical-align: top !important;
      }
      .col-num {
        width: 5% !important;
        text-align: left !important;
        padding-right: 2px !important;
      }
      .col-item {
        width: 37% !important;
        text-align: left !important;
        padding-right: 6px !important;
      }
      .col-qty {
        width: 16% !important;
        text-align: center !important;
        padding-right: 6px !important;
        white-space: nowrap !important;
      }
      .col-rate {
        width: 21% !important;
        text-align: right !important;
        padding-right: 8px !important;
        white-space: nowrap !important;
      }
      .col-total {
        width: 21% !important;
        text-align: right !important;
        white-space: nowrap !important;
      }
      thead th {
        font-size: ${fontSize} !important;
        font-weight: bold !important;
        line-height: 1.15 !important;
      }
      .pos-header-title {
        font-size: ${titleSize} !important;
        font-weight: bold !important;
        line-height: 1.2 !important;
      }
      .pos-header-sub {
        font-size: ${subSize} !important;
        line-height: 1.1 !important;
        font-weight: normal !important;
      }
      .no-print, button, .MuiButtonBase-root {
        display: none !important;
      }
    }
  `;
}

/**
 * useLayoutConfig (Rule 208 & Rule 209)
 * Manages the per-company Layout & Print configuration (including isolated posConfig):
 * - Hydrates from MongoDB (`GET /endpoint/companyProfile` -> `layoutConfig`).
 * - Caches locally in `localStorage` for instant zero-flicker CSS variable injection.
 * - Broadcasts live updates across all mounted components via `gg-layout-config-updated`.
 */
function useLayoutConfig() {
  const [config, setConfig] = useState(() => getLayoutConfigSnapshot());
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    applyCssVariables(config);
  }, [config]);

  useEffect(() => {
    const handleExternalUpdate = (e) => {
      if (e?.detail && typeof e.detail === 'object') {
        setConfig(mergeLayoutConfig(e.detail));
      } else {
        setConfig(getLayoutConfigSnapshot());
      }
    };
    window.addEventListener(UPDATE_EVENT, handleExternalUpdate);
    return () => window.removeEventListener(UPDATE_EVENT, handleExternalUpdate);
  }, []);

  useEffect(() => {
    if (serverSyncAttempted) return;
    const token = localStorage.getItem('token');
    if (!token) return;

    serverSyncAttempted = true;
    let cancelled = false;

    const syncFromServer = async () => {
      try {
        const res = await cachedGet(`${ENDPOINT_URL}/companyProfile`);
        const profile = res?.data?.data?.[0];
        if (!cancelled && profile && profile.layoutConfig && typeof profile.layoutConfig === 'object' && Object.keys(profile.layoutConfig).length > 0) {
          const merged = mergeLayoutConfig(profile.layoutConfig);
          try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
          } catch (e) {}
          applyCssVariables(merged);
          setConfig(merged);
          window.dispatchEvent(new CustomEvent(UPDATE_EVENT, { detail: merged }));
        }
      } catch (err) {
        serverSyncAttempted = false;
      }
    };

    syncFromServer();
    return () => {
      cancelled = true;
    };
  }, []);

  const setConfigVar = useCallback((key, value) => {
    setConfig((prev) => {
      const next = mergeLayoutConfig({ ...prev, [key]: value });
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch (e) {}
      applyCssVariables(next);
      window.dispatchEvent(new CustomEvent(UPDATE_EVENT, { detail: next }));
      return next;
    });
  }, []);

  const saveConfigToServer = useCallback(async (nextConfig) => {
    const merged = mergeLayoutConfig(nextConfig);
    setSaving(true);
    try {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
      } catch (e) {}
      applyCssVariables(merged);
      setConfig(merged);
      window.dispatchEvent(new CustomEvent(UPDATE_EVENT, { detail: merged }));

      const res = await axios.put(`${ENDPOINT_URL}/companyProfile/layout-config`, {
        layoutConfig: merged,
      });
      invalidateCache('/companyProfile');
      return { success: true, data: res?.data };
    } catch (error) {
      return {
        success: false,
        error: error?.response?.data?.message || error?.message || 'Failed to save settings',
      };
    } finally {
      setSaving(false);
    }
  }, []);

  const resetConfig = useCallback(async (persistToServer = true) => {
    const factory = mergeLayoutConfig({});
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (e) {}
    applyCssVariables(factory);
    setConfig(factory);
    window.dispatchEvent(new CustomEvent(UPDATE_EVENT, { detail: factory }));

    if (persistToServer) {
      return saveConfigToServer(factory);
    }
    return { success: true };
  }, [saveConfigToServer]);

  const posConfig = config.posConfig || DEFAULT_POS_CONFIG;

  return {
    config,
    posConfig,
    saving,
    setConfigVar,
    saveConfigToServer,
    resetConfig,
    buildPrintPageStyle: (options) => buildPrintPageStyle(config, options),
    buildPosPrintPageStyle: (overridePosCfg) => buildPosPrintPageStyle(overridePosCfg || posConfig),
  };
}

export default useLayoutConfig;
