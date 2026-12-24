import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import defaultConfig from '../config/layout-config.json';
import { ENDPOINT_URL } from '../apiConfig';
import { cachedGet, invalidateCache } from '../utils/apiCache';

const STORAGE_KEY = 'gg-layout-config';
const UPDATE_EVENT = 'gg-layout-config-updated';

let serverSyncAttempted = false;

export function getLayoutConfigSnapshot() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      return { ...defaultConfig, ...JSON.parse(stored) };
    }
  } catch (e) {
    // Corrupt localStorage — fall back to defaults
  }
  return { ...defaultConfig };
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
 * Builds a consistent @page print stylesheet from the active Layout & Print config.
 * Note: Thermal POS receipts (SellShopInvoiceView / ReportPos) remain isolated (Rule 37).
 */
export function buildPrintPageStyle(cfg, options = {}) {
  const merged = { ...defaultConfig, ...(cfg || {}) };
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
  ${extraCss}
}`;
}

/**
 * useLayoutConfig (Rule 208)
 * Manages the per-company Layout & Print configuration:
 * - Hydrates from MongoDB (`GET /endpoint/companyProfile` -> `layoutConfig`) so settings
 *   sync across devices, sessions, Web, Electron, and Android.
 * - Caches locally in `localStorage` for instant zero-flicker CSS variable injection.
 * - Broadcasts live updates across all mounted components via `gg-layout-config-updated`.
 */
function useLayoutConfig() {
  const [config, setConfig] = useState(() => getLayoutConfigSnapshot());
  const [saving, setSaving] = useState(false);

  // Apply CSS custom properties to :root whenever config changes
  useEffect(() => {
    applyCssVariables(config);
  }, [config]);

  // Listen for live cross-component updates
  useEffect(() => {
    const handleExternalUpdate = (e) => {
      if (e?.detail && typeof e.detail === 'object') {
        setConfig({ ...defaultConfig, ...e.detail });
      } else {
        setConfig(getLayoutConfigSnapshot());
      }
    };
    window.addEventListener(UPDATE_EVENT, handleExternalUpdate);
    return () => window.removeEventListener(UPDATE_EVENT, handleExternalUpdate);
  }, []);

  // Hydrate from MongoDB companyProfile once per session (when authenticated)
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
          const merged = { ...defaultConfig, ...profile.layoutConfig };
          try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
          } catch (e) {}
          applyCssVariables(merged);
          setConfig(merged);
          window.dispatchEvent(new CustomEvent(UPDATE_EVENT, { detail: merged }));
        }
      } catch (err) {
        // Non-blocking fallback to localStorage/defaults
        serverSyncAttempted = false;
      }
    };

    syncFromServer();
    return () => {
      cancelled = true;
    };
  }, []);

  // Update a single key locally
  const setConfigVar = useCallback((key, value) => {
    setConfig((prev) => {
      const next = { ...prev, [key]: value };
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch (e) {}
      applyCssVariables(next);
      window.dispatchEvent(new CustomEvent(UPDATE_EVENT, { detail: next }));
      return next;
    });
  }, []);

  // Save full config to MongoDB (per-company) + localStorage + broadcast
  const saveConfigToServer = useCallback(async (nextConfig) => {
    const merged = { ...defaultConfig, ...(nextConfig || {}) };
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

  // Reset all variables to factory defaults (and optionally persist to server)
  const resetConfig = useCallback(async (persistToServer = true) => {
    const factory = { ...defaultConfig };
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

  return {
    config,
    saving,
    setConfigVar,
    saveConfigToServer,
    resetConfig,
    buildPrintPageStyle: (options) => buildPrintPageStyle(config, options),
  };
}

export default useLayoutConfig;
