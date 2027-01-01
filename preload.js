const { ipcRenderer, contextBridge } = require('electron');

const electronAPI = {
  isElectron: true,
  openExternal: (url) => ipcRenderer.invoke('open-external-url', url),
  sendNotification: (message) => ipcRenderer.send('notify', message),
  restoreFocus: () => ipcRenderer.send('restore-focus'),
  syncAuthSession: (payload) => ipcRenderer.send('auth-session-sync', payload),
  getAuthSessionSync: () => ipcRenderer.sendSync('auth-session-get-sync'),
  runMarketing: (payload) => ipcRenderer.invoke('run-marketing', payload),
  exportMarketingMp4: (payload) => ipcRenderer.invoke('export-marketing-mp4', payload),
  sendInvoiceWhatsApp: (payload) => ipcRenderer.invoke('send-invoice-whatsapp', payload),
  getWhatsAppStatus: () => ipcRenderer.invoke('get-whatsapp-status'),
  reconnectWhatsApp: () => ipcRenderer.invoke('reconnect-whatsapp'),
  updater: {
    getVersion: () => ipcRenderer.invoke('updater-get-version'),
    checkForUpdates: () => ipcRenderer.invoke('updater-check'),
    downloadUpdate: () => ipcRenderer.invoke('updater-download'),
    installUpdate: () => ipcRenderer.invoke('updater-install'),
    openDownloadUrl: (url) => ipcRenderer.invoke('updater-open-external', url),
    onStatus: (callback) => {
      if (typeof callback !== 'function') return () => {};
      const listener = (_event, payload) => callback(payload);
      ipcRenderer.on('updater-status', listener);
      return () => ipcRenderer.removeListener('updater-status', listener);
    },
  },
};

try {
  contextBridge.exposeInMainWorld('electron', electronAPI);
} catch (err) {
  console.error('[Preload] Failed to expose electron bridge via contextBridge:', err);
}
