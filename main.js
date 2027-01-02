const { app, BrowserWindow, Menu, ipcMain, Notification, nativeImage, shell, dialog, session } = require('electron')
const path = require('path')
const url = require('url');

let win;
const windows = []; //Array to keep track of all windows
// Rule 221: RAM-only active auth session for Electron SHIFT + Click / child windows.
// Never persisted to disk; cleared automatically on logout or full app exit so cold launch always requires login.
let activeAuthSession = null;

ipcMain.on('auth-session-sync', (_event, payload) => {
  if (payload && typeof payload === 'object' && payload.token) {
    activeAuthSession = {
      token: String(payload.token),
      user: payload.user ? String(payload.user) : '',
      currentUserName: payload.currentUserName ? String(payload.currentUserName) : '',
    };
  } else {
    activeAuthSession = null;
  }
});

ipcMain.on('auth-session-get-sync', (event) => {
  event.returnValue = activeAuthSession;
});

function isInternalAppUrl(targetUrl) {
  if (!targetUrl || typeof targetUrl !== 'string') return false;
  if (/^file:\/\//i.test(targetUrl)) {
    const withoutHash = targetUrl.split('#')[0].split('?')[0];
    return /index\.html$/i.test(withoutHash);
  }
  return false;
}

function attachChildWindowHandler(targetWin) {
  if (!targetWin || targetWin.isDestroyed()) return;
  targetWin.webContents.setWindowOpenHandler(({ url: targetUrl }) => {
    if (isInternalAppUrl(targetUrl)) {
      createNewWindow(targetUrl);
      return { action: 'deny' };
    }
    if (/^https?:\/\//i.test(targetUrl || '')) {
      shell.openExternal(targetUrl).catch(() => {});
      return { action: 'deny' };
    }
    return { action: 'deny' };
  });
}
function getGgTypoCorrection(text) {
  if (!text || typeof text !== 'string') return null;
  const trimmed = text.trim();
  if (!trimmed) return null;

  const rules = [
    { pattern: /^(not\s+charch(ing)?|not\s+charg(ing)?|ne\s+charge\s+pas)$/i, replacement: 'NOT CHARGING' },
    { pattern: /^(no\s+powr(e)?|no\s+pwer|no\s+power|pas\s+de\s+courant|pas\s+de\s+tension|coupe\s+courant|ne\s+s['\s]?allume\s+pas)$/i, replacement: 'NO POWER' },
    { pattern: /^(court[\s\-_]circuit|court[\s\-_]circui)$/i, replacement: 'SHORT CIRCUIT' },
    { pattern: /^(four\s+elec(trique)?)$/i, replacement: 'ELECTRIC OVEN' },
    { pattern: /^(pompe\s+a\s+eau|pompe\s+d['\s]?eau)$/i, replacement: 'WATER PUMP' },
    { pattern: /^(groupe\s+electro(gene)?)$/i, replacement: 'GENERATOR' },
    { pattern: /^(chambre\s+froide)$/i, replacement: 'COLD ROOM' },
    { pattern: /^(fuite\s+d['\s]?eau)$/i, replacement: 'WATER LEAK' },
    { pattern: /^(fuite\s+de\s+gaz)$/i, replacement: 'GAS LEAK' },
    { pattern: /^(bruit\s+anormal|bruyant)$/i, replacement: 'ABNORMAL NOISE' },
    { pattern: /^(moteur\s+bloqu[eé])$/i, replacement: 'MOTOR BLOCKED' },
    { pattern: /^(entretien\s+periodique)$/i, replacement: 'PERIODIC MAINTENANCE' },
    { pattern: /^(tset\s+wronge?|test\s+wronge?|tste\s+wronge?)$/i, replacement: 'TEST WRONG' },
    { pattern: /^(lfie\s+ihis\s+good|life\s+ihis\s+good|lfie\s+is\s+good)$/i, replacement: 'LIFE IS GOOD' },
    { pattern: /^(on[\s\-_/]+off)$/i, replacement: 'ON/OFF' },
    { pattern: /^(ari)$/i, replacement: 'AIR' },
    { pattern: /^(contoner|condoner|condishioner|conditionner)$/i, replacement: 'CONDITIONER' },
    { pattern: /^(uot)$/i, replacement: 'OUT' },
    { pattern: /^(ordder|ordr)$/i, replacement: 'ORDER' },
    { pattern: /^(fullow|fllow)$/i, replacement: 'FOLLOW' },
    { pattern: /^(tste|tset|tesst|tst)$/i, replacement: 'TEST' },
    { pattern: /^(lfie|lyfe)$/i, replacement: 'LIFE' },
    { pattern: /^(ihis|isi)$/i, replacement: 'IS' },
    { pattern: /^(machin|mashin|machiene|machne)$/i, replacement: 'MACHINE' },
    { pattern: /^(camra|camer|kamra)$/i, replacement: 'CAMERA' },
    { pattern: /^(cc\s+tv)$/i, replacement: 'CCTV' },
    { pattern: /^(wronge|rong|wrog|wrng)$/i, replacement: 'WRONG' },
    { pattern: /^(powre|powr|pwer|poer)$/i, replacement: 'POWER' },
    { pattern: /^(wrkrs|workrs|wrokers)$/i, replacement: 'WORKERS' },
    { pattern: /^(probl[eèé]me?|problm|prob)$/i, replacement: 'PROBLEM' },
    { pattern: /^(elec|electrique|eletrique)$/i, replacement: 'ELECTRICAL' },
    { pattern: /^(maint|maintenace|mientenace|maintenence)$/i, replacement: 'MAINTENANCE' },
    { pattern: /^(reparation|reparer|reparartion|repar)$/i, replacement: 'REPAIR' },
    { pattern: /^(moteur|motuer|motteur)$/i, replacement: 'MOTOR' },
    { pattern: /^(batteri|batterie|baterie)$/i, replacement: 'BATTERY' },
    { pattern: /^(climatiseur|clim)$/i, replacement: 'AIR CONDITIONER' },
    { pattern: /^(generateur|groupe)$/i, replacement: 'GENERATOR' },
    { pattern: /^(compresseur|compresor)$/i, replacement: 'COMPRESSOR' },
    { pattern: /^(condensateur|condo|capaciter)$/i, replacement: 'CAPACITOR' },
    { pattern: /^(disjoncteur|disjonctuer)$/i, replacement: 'CIRCUIT BREAKER' },
    { pattern: /^(transformateur|transfo)$/i, replacement: 'TRANSFORMER' },
    { pattern: /^(remplac[eé]|remplacment|remplacement)$/i, replacement: 'REPLACED' },
    { pattern: /^(nettoy[eé]|netoyage|nettoyage)$/i, replacement: 'CLEANED' },
    { pattern: /^(costomer|custmer|customr|cleint|clien)$/i, replacement: 'CUSTOMER' },
    { pattern: /^(suplier|suppliar|fourniseur|fournissur)$/i, replacement: 'SUPPLIER' },
    { pattern: /^(invocie|invoce|factur)$/i, replacement: 'INVOICE' },
    { pattern: /^(quattion|quotatn|devis)$/i, replacement: 'QUOTATION' },
    { pattern: /^(payemnt|paymnt|peymnt)$/i, replacement: 'PAYMENT' },
    { pattern: /^(expens|expeses|depense)$/i, replacement: 'EXPENSE' },
    { pattern: /^(projct|progect|porject)$/i, replacement: 'PROJECT' },
    { pattern: /^(employe|emploe|personel)$/i, replacement: 'EMPLOYEE' }
  ];

  for (const { pattern, replacement } of rules) {
    if (pattern.test(trimmed)) {
      return replacement;
    }
  }
  return null;
}

function setupWebContentsSpellcheck(targetWin) {
  if (!targetWin || targetWin.isDestroyed()) return;
  try {
    targetWin.webContents.session.setSpellCheckerLanguages(['en-US', 'fr']);
  } catch (err) {
    console.error('Spellchecker language setup error:', err);
  }

  targetWin.webContents.on('context-menu', (event, params) => {
    const menuTemplate = [];

    // 1. GG Technical & Shop Typo Quick Fix (matches shop terminology)
    const typoWord = params.misspelledWord || (params.selectionText ? params.selectionText.trim() : '');
    const ggFix = getGgTypoCorrection(typoWord);
    if (ggFix) {
      menuTemplate.push({
        label: `✨ GG Quick Fix: "${ggFix}"`,
        click: () => {
          if (params.misspelledWord) {
            targetWin.webContents.replaceMisspelling(ggFix);
          } else {
            targetWin.webContents.insertText(ggFix);
          }
        }
      });
      menuTemplate.push({ type: 'separator' });
    }

    // 2. Standard Dictionary Spelling suggestions (English prioritized + French)
    if (params.misspelledWord) {
      if (params.dictionarySuggestions && params.dictionarySuggestions.length > 0) {
        for (const suggestion of params.dictionarySuggestions) {
          const upperSuggestion = suggestion.toUpperCase();
          menuTemplate.push({
            label: upperSuggestion,
            click: () => targetWin.webContents.replaceMisspelling(upperSuggestion)
          });
        }
      } else if (!ggFix) {
        menuTemplate.push({ label: 'No Spelling Suggestions', enabled: false });
      }
      menuTemplate.push({
        label: 'Add "' + params.misspelledWord + '" to Dictionary',
        click: () => targetWin.webContents.session.addWordToSpellCheckerDictionary(params.misspelledWord)
      });
      menuTemplate.push({ type: 'separator' });
    }

    if (params.isEditable) {
      menuTemplate.push(
        { role: 'undo' },
        { role: 'redo' },
        { type: 'separator' },
        { role: 'cut' },
        { role: 'copy' },
        { role: 'paste' },
        { role: 'selectAll' }
      );
    } else if (params.selectionText) {
      menuTemplate.push(
        { role: 'copy' }
      );
    }

    if (menuTemplate.length > 0) {
      const contextMenu = Menu.buildFromTemplate(menuTemplate);
      contextMenu.popup();
    }
  });
}

let isInstallingUpdate = false;

// Rule 183: Prevent Windows GPU shader disk-cache corruption / white-screen flicker
// while preserving unrestricted multi-window support.
app.commandLine.appendSwitch('disable-gpu-shader-disk-cache');

let lastGpuReloadAt = 0;
app.on('render-process-gone', (_event, webContents, details) => {
  try {
    const reason = details?.reason || 'unknown';
    console.warn(`[Electron Recovery] render-process-gone (reason=${reason}, exitCode=${details?.exitCode})`);
    if (reason === 'clean-exit') return;
    const crashedWin = BrowserWindow.fromWebContents(webContents);
    if (crashedWin && !crashedWin.isDestroyed()) {
      setTimeout(() => {
        if (crashedWin && !crashedWin.isDestroyed()) {
          crashedWin.webContents.reload();
        }
      }, 250);
    }
  } catch (err) {
    console.error('[Electron Recovery] render-process-gone handler error:', err.message);
  }
});

app.on('child-process-gone', (_event, details) => {
  try {
    const type = details?.type || 'unknown';
    const reason = details?.reason || 'unknown';
    console.warn(`[Electron Recovery] child-process-gone (type=${type}, reason=${reason})`);
    if (type === 'GPU' || reason === 'crashed') {
      const now = Date.now();
      if (now - lastGpuReloadAt < 5000) return;
      lastGpuReloadAt = now;
      BrowserWindow.getAllWindows().forEach((w) => {
        if (w && !w.isDestroyed() && !w.isMinimized()) {
          setTimeout(() => {
            if (w && !w.isDestroyed()) {
              w.webContents.reload();
            }
          }, 300);
        }
      });
    }
  } catch (err) {
    console.error('[Electron Recovery] child-process-gone handler error:', err.message);
  }
});

function attachSafeUnloadHandler(targetWin) {
  if (!targetWin || targetWin.isDestroyed()) return;
  targetWin.webContents.on('will-prevent-unload', (event) => {
    if (isInstallingUpdate) {
      event.preventDefault();
      return;
    }
    const choice = dialog.showMessageBoxSync(targetWin, {
      type: 'question',
      buttons: ['Leave & Close', 'Stay'],
      title: 'Unsaved Changes',
      message: 'You have unsaved changes on this page. Are you sure you want to close?',
      defaultId: 0,
      cancelId: 1
    });
    if (choice === 0) {
      event.preventDefault();
    } else if (targetWin && !targetWin.isDestroyed()) {
      setTimeout(() => {
        if (targetWin && !targetWin.isDestroyed()) {
          targetWin.focus();
          targetWin.webContents.focus();
        }
      }, 30);
    }
  });
}

function attachElectronFocusRecovery(targetWin) {
  if (!targetWin || targetWin.isDestroyed()) return;
  const restoreWebContentsFocus = () => {
    if (targetWin && !targetWin.isDestroyed() && !targetWin.isMinimized()) {
      try {
        targetWin.focus();
        targetWin.webContents.focus();
      } catch (_) {}
    }
  };
  targetWin.webContents.on('did-finish-load', restoreWebContentsFocus);
  targetWin.webContents.on('did-navigate-in-page', () => {
    setTimeout(restoreWebContentsFocus, 25);
  });
  targetWin.on('focus', () => {
    if (targetWin && !targetWin.isDestroyed() && !targetWin.isMinimized()) {
      try {
        targetWin.webContents.focus();
      } catch (_) {}
    }
  });
  targetWin.on('show', restoreWebContentsFocus);
  targetWin.on('restore', restoreWebContentsFocus);
}

ipcMain.on('restore-focus', (event) => {
  try {
    const senderWin = BrowserWindow.fromWebContents(event.sender);
    if (senderWin && !senderWin.isDestroyed() && !senderWin.isMinimized()) {
      senderWin.focus();
      senderWin.webContents.focus();
    }
  } catch (_) {}
});

function createWindow() {
  win = new BrowserWindow({
    webPreferences: {
      devTools: true,
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js'),
      webSecurity: true,
      spellcheck: true,
      webviewTag: true
    },
    icon: 'Icon.png'
  })
  win.maximize();
  setupWebContentsSpellcheck(win);
  attachSafeUnloadHandler(win);
  attachElectronFocusRecovery(win);
  attachChildWindowHandler(win);
  win.loadURL(url.format({
    pathname: path.join(__dirname, 'index.html'),
    protocol: 'file:',
    slashes: true
  }))
  
  win.on('closed', function () {
    win = null;
  })
  const mainMenu = Menu.buildFromTemplate([
    {
      label: 'File',
      submenu: [
        {
          label: 'Clear Cache',
          click: () => {
            win.webContents.send('clear-cache')
            clearAppCache(win)
          }
        }
        ,
        { role: 'quit' }
      ]
    },
    // { role: 'editMenu' }
    {
      label: 'Edit',
      submenu: [
        { role: 'undo' },
        { role: 'redo' },
        { type: 'separator' },
        { role: 'cut' },
        { role: 'copy' },
        { role: 'paste' },
        { role: 'delete' },
        { type: 'separator' },
        { role: 'selectAll' }
      ]
    },
    // { role: 'viewMenu' }
    {
      label: 'View',
      submenu: [
        { role: 'reload' },
        { role: 'forceReload' },
        { role: 'toggleDevTools' },
        { type: 'separator' },
        { role: 'resetZoom' },
        { role: 'zoomIn' },
        { role: 'zoomOut' },
        { type: 'separator' }
      ]
    },
    // { role: 'windowMenu' }
    {
      label: 'Window',
      submenu: [
        {
          label: 'New Window',
          click: () => {
            createNewWindow();
          }
        },
        { type: 'separator' },
        { role: 'minimize' },
        { role: 'zoom' },
        { role: 'Close' }
      ]
    }
  ]);
  Menu.setApplicationMenu(mainMenu)
}

function createNewWindow(targetUrl) {
  let newWin = new BrowserWindow({
    webPreferences: {
      devTools: false,
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js'),
      webSecurity: true,
      spellcheck: true,
      webviewTag: true
    },
    icon: 'Icon.png'
  })
  newWin.maximize();
  setupWebContentsSpellcheck(newWin);
  attachSafeUnloadHandler(newWin);
  attachElectronFocusRecovery(newWin);
  attachChildWindowHandler(newWin);
  newWin.loadURL((targetUrl && isInternalAppUrl(targetUrl)) ? targetUrl : url.format({
    pathname: path.join(__dirname, 'index.html'),
    protocol: 'file:',
    slashes: true
  }))
  //new
  newWin.on('closed', function () {
    const index = windows.indexOf(newWin);
    if (index > -1) {
      windows.splice(index, 1)
    }
    newWin = null;
  });
  windows.push(newWin)
}

function ensureWhatsAppDaemonRunning() {
  const agentDir = 'C:\\Users\\GG\\fb-whatsapp-agent';
  const agentScript = path.join(agentDir, 'agent.js');
  if (!fs.existsSync(agentScript)) return;

  const req = http.get('http://127.0.0.1:5055/status', { timeout: 1500 }, (res) => {
    if (res.statusCode === 200) {
      console.log('[WhatsAppDaemon] Already active and listening on port 5055');
    }
  });
  req.on('error', () => {
    console.log('[WhatsAppDaemon] Launching persistent background daemon on port 5055...');
    try {
      const daemonProc = spawn('node', [agentScript, '--server'], {
        cwd: agentDir,
        detached: true,
        stdio: 'ignore'
      });
      daemonProc.unref();
    } catch (e) {
      console.warn('[WhatsAppDaemon] Spawn error:', e.message);
    }
  });
  req.on('timeout', () => { req.destroy(); });
}

const ZAYN_HQ_ORIGIN = 'https://zayn-agent-production.up.railway.app';
const ZAYN_HQ_PARTITION = 'persist:zayn-hq';

// Rule 263: Dedicated persistent session partition for embedded Zayn HQ <webview>
// so zayn_session cookies, /office/ws live avatars, PIN unlock, and microphone calls work natively inside Electron.
function setupZaynHqSession() {
  try {
    const zaynSession = session.fromPartition(ZAYN_HQ_PARTITION);
    const allowedPermissions = new Set([
      'media',
      'audioCapture',
      'microphone',
      'notifications',
      'fullscreen',
      'pointerLock',
      'clipboard-sanitized-write',
    ]);
    zaynSession.setPermissionRequestHandler((webContents, permission, callback, details) => {
      const origin = String(details?.requestingUrl || webContents?.getURL() || '');
      if (origin.startsWith(ZAYN_HQ_ORIGIN) && allowedPermissions.has(permission)) {
        return callback(true);
      }
      return callback(false);
    });
    zaynSession.setPermissionCheckHandler((_webContents, permission, requestingOrigin) => {
      const origin = String(requestingOrigin || '');
      return origin.startsWith(ZAYN_HQ_ORIGIN) && allowedPermissions.has(permission);
    });
  } catch (err) {
    console.warn('[ZaynHQ] Failed to configure persist:zayn-hq session:', err.message);
  }
}

ipcMain.handle('open-external-url', async (_event, targetUrl) => {
  if (typeof targetUrl !== 'string' || !/^https:\/\//i.test(targetUrl.trim())) {
    return { ok: false, error: 'Only HTTPS URLs are allowed' };
  }
  await shell.openExternal(targetUrl.trim());
  return { ok: true };
});

app.on('ready', async () => {
  // Rule 236: Clear Chromium HTTP disk cache on boot (preserves cookies/localStorage/sessionStorage)
  // so stale 301 redirects from past SSL/DNS changes can never trap API requests in ERR_TOO_MANY_REDIRECTS.
  try {
    await session.defaultSession.clearCache();
  } catch (_) {}
  setupZaynHqSession();
  ensureWhatsAppDaemonRunning();
  createWindow();
})
ipcMain.on('notify', (event, message) => {
  new Notification({ title: 'New Notification', body: message }).show();
})
{/*const updateOverlayIcon = (overlayIconUrl) => {
  let overlayIconPath;
  if (overlayIconUrl > 0) {
    overlayIconPath = path.join(__dirname, 'circle.png')
  } else {
    overlayIconPath = ''
  }
  const overlayImage = nativeImage.createFromPath(overlayIconPath);
  win.setOverlayIcon(overlayImage, overlayIconUrl > 0?`${overlayIconUrl}`:'')
}
ipcMain.on('update-badge-count',(event, overlayIconUrl)=>{
  updateOverlayIcon(overlayIconUrl)
})*/}

app.on('activate', () => {
  if (win === null) {
    createWindow()
  }
})

app.on('window-all-closed', () => {
  if (isInstallingUpdate) return;
  if (process.platform !== 'darwin') {
    app.quit()
  }
})
function clearAppCache(win) {
  win.webContents.session.clearStorageData({ storages: ['indexdb', 'localstorage'] })
    .then(() => {
      console.log('clear')
    })
    .catch((error) => {
      console.error('error')
    })
}

const fs = require('fs');
const http = require('http');
const https = require('https');
const { execFile, spawn } = require('child_process');

function forwardToCloudMarketing(payload) {
  return new Promise((resolve, reject) => {
    const postData = JSON.stringify(payload || {});
    const req = https.request('https://api.globalgate.sarl/api/marketing/publish', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(postData),
        'x-user-name': payload?.userName || '',
        'x-user-id': payload?.userId || ''
      },
      timeout: 120000
    }, (res) => {
      let body = '';
      res.on('data', chunk => { body += chunk; });
      res.on('end', () => {
        try {
          resolve(JSON.parse(body));
        } catch (e) {
          reject(new Error(`Cloud response parse error: ${body.slice(0, 100)}`));
        }
      });
    });
    req.on('error', reject);
    req.on('timeout', () => {
      req.destroy();
      reject(new Error('Cloud marketing request timed out.'));
    });
    req.write(postData);
    req.end();
  });
}

ipcMain.handle('run-marketing', async (event, payload) => {
  const { brief, whatsappNumber, platforms = {}, productImage = null, previewOnly = false, theme = 'universal', isFullFlyer = false, customSlogan = '' } = payload || {};
  const agentDir = 'C:\\Users\\GG\\fb-whatsapp-agent';
  const agentScript = path.join(agentDir, 'agent.js');
  const flyerPath = path.join(agentDir, 'generated_flyer.png');

  // If local script does not exist (any employee laptop without local agent), route directly to 24/7 Railway Cloud API
  if (!fs.existsSync(agentScript)) {
    try {
      console.log('☁️ Local agent script not present. Forwarding marketing request directly to Railway Cloud WhatsApp Master...');
      return await forwardToCloudMarketing(payload);
    } catch (err) {
      return {
        success: false,
        error: `Cloud dispatch error: ${err.message}`
      };
    }
  }

  // Clear previous flyer before generating new one so stale flyers are never returned
  if (fs.existsSync(flyerPath)) {
    try {
      fs.unlinkSync(flyerPath);
    } catch (_) {}
  }

  const postToFacebook = platforms.facebook !== false;
  const sendWhatsApp = Boolean(platforms.whatsapp && whatsappNumber);
  const sendWhatsAppStatus = Boolean(platforms.whatsappStatus);
  const postToInstagram = Boolean(platforms.instagram);

  let tempProductImagePath = null;
  if (productImage && typeof productImage === 'string' && productImage.startsWith('data:image')) {
    try {
      const base64Data = productImage.replace(/^data:image\/\w+;base64,/, '');
      tempProductImagePath = path.join(agentDir, 'temp_product.png');
      fs.writeFileSync(tempProductImagePath, Buffer.from(base64Data, 'base64'));
    } catch (e) {
      console.warn('Could not write temp product image:', e.message);
    }
  } else {
    const oldTemp = path.join(agentDir, 'temp_product.png');
    if (fs.existsSync(oldTemp)) {
      try { fs.unlinkSync(oldTemp); } catch (_) {}
    }
  }

  const args = [
    agentScript,
    brief || 'Special Promotion',
    `--wa=${whatsappNumber || ''}`
  ];

  if (previewOnly) {
    args.push('--preview-only');
  } else {
    args.push(postToFacebook ? '--fb' : '--no-fb');
    args.push(sendWhatsApp ? '--send-wa' : '--no-wa');
    if (sendWhatsAppStatus) args.push('--wa-status');
    args.push(postToInstagram ? '--send-ig' : '--no-ig');
  }

  if (tempProductImagePath && fs.existsSync(tempProductImagePath)) {
    args.push(`--product-image=${tempProductImagePath}`);
  }

  if (theme) {
    args.push(`--theme=${theme}`);
  }

  if (isFullFlyer) {
    args.push('--full-flyer');
  }

  if (customSlogan && String(customSlogan).trim()) {
    args.push(`--custom-slogan=${String(customSlogan).trim()}`);
  }

  const waCount = String(whatsappNumber || '').split(/[,;]+/).filter((s) => s.trim()).length;
  const execTimeout = 120000 + Math.max(0, waCount - 1) * 35000;

  // Strategy A: If local persistent background daemon is running on port 5055, forward directly for ultra-fast dispatch!
  try {
    const isDaemonAlive = await new Promise((resolve) => {
      const ping = http.get('http://127.0.0.1:5055/status', { timeout: 1500 }, (res) => {
        resolve(res.statusCode === 200);
      });
      ping.on('error', () => resolve(false));
      ping.on('timeout', () => { ping.destroy(); resolve(false); });
    });

    if (isDaemonAlive) {
      console.log('⚡ Main IPC dispatching marketing campaign directly to daemon on port 5055...');
      let tempProductBase64 = null;
      if (productImage && typeof productImage === 'string') {
        tempProductBase64 = productImage;
      }
      const daemonPayload = {
        brief,
        whatsappNumber,
        productImage: tempProductBase64,
        theme,
        isFullFlyer,
        previewOnly,
        customSlogan,
        postToFacebook,
        sendWhatsApp,
        sendWhatsAppStatus,
        postToInstagram
      };

      const daemonRes = await new Promise((resolve, reject) => {
        const bodyStr = JSON.stringify(daemonPayload);
        const req = http.request({
          hostname: '127.0.0.1',
          port: 5055,
          path: '/publish',
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Content-Length': Buffer.byteLength(bodyStr)
          },
          timeout: execTimeout
        }, (res) => {
          let resData = '';
          res.on('data', chunk => { resData += chunk; });
          res.on('end', () => {
            try {
              resolve(JSON.parse(resData || '{}'));
            } catch (e) {
              reject(e);
            }
          });
        });
        req.on('error', reject);
        req.on('timeout', () => {
          req.destroy();
          reject(new Error('Persistent daemon marketing dispatch timed out'));
        });
        req.write(bodyStr);
        req.end();
      });

      if (daemonRes && (daemonRes.success || daemonRes.facebook || daemonRes.whatsapp || daemonRes.flyerBase64)) {
        return daemonRes;
      }
    }
  } catch (daemonErr) {
    console.warn('Daemon dispatch failed or inactive, falling back to node CLI:', daemonErr.message);
  }

  return new Promise((resolve) => {
    execFile('node', args, { cwd: agentDir, timeout: execTimeout, maxBuffer: 20 * 1024 * 1024 }, (error, stdout, stderr) => {
      let waReport = null;
      const reportMatch = (stdout || '').match(/WA_REPORT_JSON:(\{.*\})/);
      if (reportMatch) {
        try { waReport = JSON.parse(reportMatch[1]); } catch (_) {}
      }
      let flyerBase64 = null;
      if (fs.existsSync(flyerPath)) {
        try {
          const buf = fs.readFileSync(flyerPath);
          flyerBase64 = `data:image/png;base64,${buf.toString('base64')}`;
        } catch (e) {
          console.warn('Could not read flyer file:', e.message);
        }
      }

      let fbPostId = null;
      const fbMatch = (stdout || '').match(/Main Timeline Feed Post Created:\s*([^\s\n\r]+)/i) || (stdout || '').match(/Live Feed Post Published ID:\s*([^\s\n\r]+)/i) || (stdout || '').match(/Facebook post published! Post ID:\s*([^\s\n\r]+)/i) || (stdout || '').match(/Post ID:\s*([^\s\n\r]+)/i);
      if (fbMatch) {
        fbPostId = fbMatch[1];
      }

      let igPostId = null;
      const igMatch = (stdout || '').match(/Instagram post published! Post ID:\s*([^\s\n\r]+)/i) || (stdout || '').match(/"instagram":\s*\{\s*"success":\s*true,\s*"postId":\s*"([^"]+)"/i);
      if (igMatch) {
        igPostId = igMatch[1];
      }

      const fbSuccess = Boolean(fbPostId) || (stdout || '').includes('[SUCCESS] Facebook post published');
      const waSuccess = (stdout || '').includes('[SUCCESS] Flyer & caption delivered to WhatsApp');
      const waStatusSuccess = (stdout || '').includes('[SUCCESS] Flyer & caption published to WhatsApp Status');
      const igSuccess = Boolean(igPostId) || (stdout || '').includes('[SUCCESS] Instagram post published');

      let igError = null;
      if (!igSuccess && postToInstagram && !previewOnly) {
        const igErrMatch = (stdout || '').match(/Instagram posting failed:\s*([^\n\r]+)/i) || (stdout || '').match(/Instagram Permission Missing:\s*([^\n\r]+)/i);
        igError = igErrMatch ? igErrMatch[1] : 'Instagram publication failed or requires permissions';
      }

      const headlineMatch = (stdout || '').match(/"headline":\s*"([^"]+)"/i);
      const parsedHeadline = headlineMatch ? headlineMatch[1] : null;

      resolve({
        success: Boolean(flyerBase64) || fbSuccess || waSuccess || igSuccess,
        previewOnly: Boolean(previewOnly),
        brief,
        headline: parsedHeadline,
        flyerBase64,
        facebook: {
          success: fbSuccess,
          postId: fbPostId,
          postUrl: fbPostId ? `https://www.facebook.com/${fbPostId}` : null,
          error: !fbSuccess && postToFacebook && !previewOnly ? 'Facebook posting failed' : null
        },
        whatsapp: {
          success: waSuccess || waStatusSuccess,
          target: whatsappNumber,
          statusStory: waStatusSuccess,
          report: waReport,
          message: (waReport && waReport.details && waReport.details.length === 1 && waReport.details[0].self && waReport.sent === 1)
            ? 'Delivered to "Message yourself" (Your own WhatsApp)'
            : waReport
            ? `WhatsApp: ${waReport.sent} sent` + (waReport.failed ? `, ${waReport.failed} failed` : '') + (waReport.skipped ? `, ${waReport.skipped} skipped (daily limit)` : '')
            : ((waSuccess && waStatusSuccess)
              ? 'WhatsApp Delivered to Contact & Status Story'
              : (waStatusSuccess ? 'WhatsApp Published to Status Story' : (waSuccess ? 'WhatsApp Delivered Successfully' : null))),
          error: (!waSuccess && !waStatusSuccess && (sendWhatsApp || sendWhatsAppStatus) && !previewOnly)
            ? 'WhatsApp automated dispatch timed out or was not delivered'
            : null
        },
        instagram: {
          success: igSuccess,
          postId: igPostId,
          postUrl: igPostId ? `https://www.instagram.com/p/${igPostId}` : null,
          error: igError
        },
        output: stdout || stderr
      });
    });
  });
});

ipcMain.handle('send-invoice-whatsapp', async (event, payload) => {
  const { invoices = [], templateMessage = '', phoneOverrides = {} } = payload || {};
  const agentDir = 'C:\\Users\\GG\\fb-whatsapp-agent';
  const agentScript = path.join(agentDir, 'agent.js');

  if (!fs.existsSync(agentScript)) {
    return {
      success: false,
      error: `WhatsApp agent script not found at ${agentScript}`
    };
  }

  const validInvoices = invoices.filter(inv => {
    const st = String(inv.status || '').toUpperCase().trim();
    return st === 'SENT' || st === 'PARTIALLY-PAID' || st === 'PARTIALLY PAID' || st === 'PARTIALLY_PAID' || st === 'FREE OF CHARGE' || st === 'FREE-OF-CHARGE';
  });
  if (validInvoices.length === 0) {
    return {
      success: false,
      error: 'Only invoices with status SENT, PARTIALLY-PAID, or FREE OF CHARGE can be sent via WhatsApp.'
    };
  }

  const batchPayload = {
    invoices: validInvoices,
    templateMessage: templateMessage || 'Dear Valued Customer, please find attached your official invoice from Global Gate SARL. Thank you for your business!',
    phoneOverrides
  };

  // 1. Try sending directly to active persistent background daemon on port 5055 (instant 2-3s dispatch!)
  try {
    const isDaemonAlive = await new Promise((resolve) => {
      const ping = http.get('http://127.0.0.1:5055/status', { timeout: 1500 }, (res) => {
        resolve(res.statusCode === 200);
      });
      ping.on('error', () => resolve(false));
      ping.on('timeout', () => { ping.destroy(); resolve(false); });
    });

    if (isDaemonAlive) {
      console.log('⚡ Main IPC dispatching directly to persistent WhatsApp daemon on port 5055...');
      const daemonReport = await new Promise((resolve, reject) => {
        const bodyStr = JSON.stringify(batchPayload);
        const req = http.request({
          hostname: '127.0.0.1',
          port: 5055,
          path: '/send-invoices',
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Content-Length': Buffer.byteLength(bodyStr)
          },
          timeout: 180000 + (validInvoices.length * 15000)
        }, (res) => {
          let resData = '';
          res.on('data', chunk => { resData += chunk; });
          res.on('end', () => {
            try {
              resolve(JSON.parse(resData || '{}'));
            } catch (e) {
              reject(e);
            }
          });
        });
        req.on('error', reject);
        req.on('timeout', () => {
          req.destroy();
          reject(new Error('Persistent WhatsApp daemon dispatch timed out'));
        });
        req.write(bodyStr);
        req.end();
      });

      const sentCount = Number(daemonReport?.sent || 0);
      const failedCount = Number(daemonReport?.failed !== undefined ? daemonReport.failed : Math.max(0, validInvoices.length - sentCount));
      const hasSentAny = sentCount > 0;
      const isFullSuccess = Boolean(daemonReport?.success) || (sentCount === validInvoices.length && failedCount === 0);

      return {
        success: isFullSuccess || hasSentAny,
        partial: hasSentAny && failedCount > 0,
        error: daemonReport?.error || (!hasSentAny && failedCount > 0 ? (daemonReport?.details?.[0]?.error || 'Failed to dispatch invoices') : null),
        report: {
          ...daemonReport,
          total: validInvoices.length,
          sent: sentCount,
          failed: failedCount,
          details: Array.isArray(daemonReport?.details) ? daemonReport.details : []
        }
      };
    } else {
      // Daemon not running: spawn it in the background for future dispatches!
      try {
        const daemonProc = spawn('node', [agentScript, '--server'], {
          cwd: agentDir,
          detached: true,
          stdio: 'ignore'
        });
        daemonProc.unref();
      } catch (errSpawn) {
        console.warn('Could not launch background daemon:', errSpawn.message);
      }
    }
  } catch (daemonErr) {
    console.warn('Direct daemon call failed, falling back to CLI batch runner:', daemonErr.message);
  }

  // 2. Fallback: Standalone batch CLI execution
  const tempPayloadPath = path.join(agentDir, `invoice_batch_${Date.now()}.json`);
  fs.writeFileSync(tempPayloadPath, JSON.stringify(batchPayload, null, 2), 'utf-8');

  const timeoutMs = 150000 + Math.max(0, validInvoices.length - 1) * 45000;

  return new Promise((resolve) => {
    execFile('node', [agentScript, '--invoice-batch', `--payload=${tempPayloadPath}`], {
      cwd: agentDir,
      timeout: timeoutMs,
      maxBuffer: 20 * 1024 * 1024
    }, (error, stdout, stderr) => {
      try { fs.unlinkSync(tempPayloadPath); } catch (_) {}

      let report = null;
      const reportMatch = (stdout || '').match(/INVOICE_REPORT_JSON:(\{.*\})/);
      if (reportMatch) {
        try { report = JSON.parse(reportMatch[1]); } catch (_) {}
      }

      // If report was not emitted cleanly, reconstruct it from per-invoice progress and success logs
      if (!report) {
        const progressLines = (stdout || '').match(/INVOICE_PROGRESS_JSON:(\{.*\})/g) || [];
        const details = [];
        progressLines.forEach(line => {
          try {
            const parsed = JSON.parse(line.replace('INVOICE_PROGRESS_JSON:', ''));
            details.push(parsed);
          } catch (_) {}
        });

        const successMatches = (stdout || '').match(/\[SUCCESS\] Invoice (INV-\d+) delivered to (\S+)/g) || [];
        const sentCount = details.filter(d => d.status === 'sent').length || successMatches.length;

        report = {
          total: validInvoices.length,
          sent: sentCount,
          failed: Math.max(0, validInvoices.length - sentCount),
          details: details.length > 0 ? details : successMatches.map(m => {
            const parts = m.match(/\[SUCCESS\] Invoice (INV-\d+) delivered to (\S+)/);
            return {
              invoiceNumber: parts ? parts[1].replace('INV-', '') : '',
              phone: parts ? parts[2] : '',
              status: 'sent'
            };
          }),
          output: stdout || stderr
        };
      }

      const sentCount = Number(report?.sent || 0);
      const failedCount = Number(report?.failed !== undefined ? report.failed : Math.max(0, validInvoices.length - sentCount));
      const hasSentAny = sentCount > 0;
      const isFullSuccess = !error && sentCount === validInvoices.length;

      resolve({
        success: isFullSuccess || hasSentAny,
        partial: hasSentAny && failedCount > 0,
        error: error && !hasSentAny ? (error.message || stderr) : null,
        report: {
          ...report,
          total: validInvoices.length,
          sent: sentCount,
          failed: failedCount,
          details: Array.isArray(report?.details) ? report.details : []
        }
      });
    });
  });
});

ipcMain.handle('get-whatsapp-status', async () => {
  try {
    const statusData = await new Promise((resolve, reject) => {
      const ping = http.get('http://127.0.0.1:5055/status', { timeout: 2000 }, (res) => {
        let data = '';
        res.on('data', chunk => { data += chunk; });
        res.on('end', () => {
          try { resolve(JSON.parse(data || '{}')); } catch (e) { reject(e); }
        });
      });
      ping.on('error', reject);
      ping.on('timeout', () => { ping.destroy(); reject(new Error('timeout')); });
    });
    return statusData;
  } catch (err) {
    return { status: 'offline', whatsappState: 'DISCONNECTED', error: err.message };
  }
});

ipcMain.handle('reconnect-whatsapp', async () => {
  try {
    const resData = await new Promise((resolve, reject) => {
      const req = http.request({
        hostname: '127.0.0.1',
        port: 5055,
        path: '/reconnect',
        method: 'POST',
        timeout: 5000
      }, (res) => {
        let data = '';
        res.on('data', chunk => { data += chunk; });
        res.on('end', () => {
          try { resolve(JSON.parse(data || '{}')); } catch (e) { reject(e); }
        });
      });
      req.on('error', reject);
      req.on('timeout', () => { req.destroy(); reject(new Error('timeout')); });
      req.end();
    });
    return resData;
  } catch (err) {
    return { success: false, error: err.message };
  }
});

// ===========================================================================
// Automatic In-App Update System (v3.7.5)
// ===========================================================================
let autoUpdater = null;
try {
  ({ autoUpdater } = require('electron-updater'));
  autoUpdater.autoDownload = false;
  autoUpdater.autoInstallOnAppQuit = true;
  autoUpdater.setFeedURL({
    provider: 'generic',
    url: 'https://api.globalgate.sarl/downloads'
  });

  const broadcastUpdaterStatus = (payload) => {
    BrowserWindow.getAllWindows().forEach((w) => {
      if (w && !w.isDestroyed() && w.webContents) {
        w.webContents.send('updater-status', payload);
      }
    });
  };

  autoUpdater.on('checking-for-update', () => {
    broadcastUpdaterStatus({ status: 'checking' });
  });
  autoUpdater.on('update-available', (info) => {
    broadcastUpdaterStatus({ status: 'available', version: info?.version });
  });
  autoUpdater.on('update-not-available', (info) => {
    broadcastUpdaterStatus({ status: 'up-to-date', version: info?.version });
  });
  autoUpdater.on('download-progress', (progress) => {
    broadcastUpdaterStatus({
      status: 'downloading',
      percent: Math.round(progress?.percent || 0),
      bytesPerSecond: progress?.bytesPerSecond || 0,
      transferred: progress?.transferred || 0,
      total: progress?.total || 0
    });
  });
  autoUpdater.on('update-downloaded', (info) => {
    broadcastUpdaterStatus({ status: 'downloaded', version: info?.version });
  });
  autoUpdater.on('error', (err) => {
    broadcastUpdaterStatus({
      status: 'error',
      error: err ? (err.message || String(err)) : 'Unknown updater error'
    });
  });
} catch (err) {
  console.warn('[AutoUpdater] Not available in this environment:', err.message);
}

ipcMain.handle('updater-get-version', async () => {
  return app.getVersion();
});

ipcMain.handle('updater-check', async () => {
  if (!autoUpdater) return { ok: false, error: 'autoUpdater unavailable' };
  if (!app.isPackaged) {
    return { ok: false, devMode: true, error: 'Skipped in unpackaged dev mode' };
  }
  try {
    const result = await autoUpdater.checkForUpdates();
    return { ok: true, version: result?.updateInfo?.version || null };
  } catch (err) {
    return { ok: false, error: err.message };
  }
});

ipcMain.handle('updater-download', async () => {
  if (!autoUpdater) return { ok: false, error: 'autoUpdater unavailable' };
  try {
    await autoUpdater.downloadUpdate();
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err.message };
  }
});

ipcMain.handle('updater-install', async () => {
  if (!autoUpdater) return { ok: false, error: 'autoUpdater unavailable' };
  isInstallingUpdate = true;
  setImmediate(() => {
    // 1. Trigger quitAndInstall(true, true) FIRST so electron-updater sets
    //    quitAndInstallCalled = true and spawns NSIS with isForceRunAfter = true
    //    (automatically relaunching Global Gate to the login screen after silent install).
    autoUpdater.quitAndInstall(true, true);
    // 2. Force-destroy all open windows right away so dirty forms / beforeunload
    //    never block app.quit() or cause "Global Gate cannot be closed".
    try {
      BrowserWindow.getAllWindows().forEach((w) => {
        if (w && !w.isDestroyed()) {
          w.removeAllListeners('close');
          w.destroy();
        }
      });
    } catch (e) {
      console.warn('[AutoUpdater] Error destroying windows before install:', e.message);
    }
  });
  return { ok: true };
});

ipcMain.handle('updater-open-external', async (_event, targetUrl) => {
  if (typeof targetUrl !== 'string' || !targetUrl.startsWith('https://api.globalgate.sarl/')) {
    return { ok: false, error: 'Invalid download URL' };
  }
  await shell.openExternal(targetUrl);
  return { ok: true };
});

let cachedRemotionServeUrl = null;
ipcMain.handle('export-marketing-mp4', async (_event, payload = {}) => {
  try {
    const aspect = payload.aspect === 'reel' ? 'reel' : 'square';
    const defaultName = aspect === 'reel' ? 'GlobalGate-Promo-Reel.mp4' : 'GlobalGate-Promo-Video.mp4';
    const saveRes = await dialog.showSaveDialog(win, {
      title: 'Export Remotion Promo Video (MP4)',
      defaultPath: path.join(app.getPath('downloads'), defaultName),
      filters: [{ name: 'MP4 Video', extensions: ['mp4'] }],
    });
    if (win && !win.isDestroyed()) {
      setTimeout(() => {
        if (win && !win.isDestroyed()) {
          win.focus();
          win.webContents.focus();
        }
      }, 30);
    }
    if (saveRes.canceled || !saveRes.filePath) {
      return { success: false, canceled: true };
    }

    let bundle, selectComposition, renderMedia;
    const fs = require('fs');
    const os = require('os');
    const devWorkspace = 'D:\\GG\\GG-Managment2026\\ancient-kepler Pro';
    const candidateRoots = [
      !__dirname.includes('.asar') ? __dirname : null,
      !process.cwd().includes('.asar') ? process.cwd() : null,
      fs.existsSync(devWorkspace) ? devWorkspace : null,
    ].filter(Boolean);

    let entryPoint = '';
    for (const rootDir of candidateRoots) {
      const candidate = path.join(rootDir, 'src', 'remotion', 'index.js');
      if (!candidate.includes('.asar') && fs.existsSync(candidate)) {
        entryPoint = candidate;
        break;
      }
    }

    if (!entryPoint) {
      return {
        success: false,
        error: 'Local Remotion studio source folder was not found on this PC. Use Download Studio PNG instead.',
      };
    }

    const projectRoot = path.dirname(path.dirname(path.dirname(entryPoint)));
    try {
      const bundlerPath = require.resolve('@remotion/bundler', { paths: [projectRoot, ...candidateRoots] });
      const rendererPath = require.resolve('@remotion/renderer', { paths: [projectRoot, ...candidateRoots] });
      ({ bundle } = require(bundlerPath));
      ({ selectComposition, renderMedia } = require(rendererPath));
    } catch (modErr) {
      return {
        success: false,
        error: 'Local Remotion MP4 renderer is not installed on this PC. Use Download Studio PNG instead.',
      };
    }

    if (process.cwd().includes('.asar')) {
      process.chdir(projectRoot);
    }

    if (!cachedRemotionServeUrl || !fs.existsSync(cachedRemotionServeUrl)) {
      const bundleOutDir = path.join(os.tmpdir(), 'gg-remotion-bundle-v2');
      cachedRemotionServeUrl = await bundle({
        entryPoint,
        outDir: bundleOutDir,
      });
    }

    // Rule 265 / 268: Use custom uploaded audio (data:audio/...;base64) first, or inline local studio-bgm.wav
    // so Remotion never attempts localhost HTTP audio fetches that fail with ECONNREFUSED.
    let inlineAudioSrc = null;
    if (typeof payload.customAudioSrc === 'string' && /^data:audio\/[a-z0-9.+-]+;base64,/i.test(payload.customAudioSrc.trim())) {
      inlineAudioSrc = payload.customAudioSrc.trim();
    } else {
      try {
        const bgmPath = path.join(projectRoot, 'src', 'remotion', 'studio-bgm.wav');
        if (fs.existsSync(bgmPath)) {
          const bgmBuf = fs.readFileSync(bgmPath);
          if (bgmBuf && bgmBuf.length > 0 && bgmBuf.length <= 2 * 1024 * 1024) {
            inlineAudioSrc = `data:audio/wav;base64,${bgmBuf.toString('base64')}`;
          }
        }
      } catch (_) {
        inlineAudioSrc = null;
      }
    }

    let inlineBrandLogo = payload.brandLogo || null;
    if (!inlineBrandLogo) {
      try {
        const logoPath = path.join(projectRoot, 'src', 'js', 'img', 'GG-2 copy.png');
        if (fs.existsSync(logoPath)) {
          inlineBrandLogo = `data:image/png;base64,${fs.readFileSync(logoPath).toString('base64')}`;
        }
      } catch (_) {}
    }

    const reelStyle = payload.reelStyle === 'beat_drop' ? 'beat_drop' : 'standard';
    const beatDropOffsetSec = Math.max(1.0, Math.min(12.0, Number(payload.beatDropOffsetSec) || 4.0));
    const showcaseMedia = Array.isArray(payload.showcaseMedia)
      ? payload.showcaseMedia.filter((m) => m && typeof (m.dataUrl || m.src || m) === 'string').slice(0, 8)
      : [];
    const videoClips = Array.isArray(payload.videoClips)
      ? payload.videoClips.filter((v) => v && typeof (v.dataUrl || v.src || v) === 'string').slice(0, 8)
      : [];

    const isBeatDrop = reelStyle === 'beat_drop' && showcaseMedia.length > 0;
    const forceReel = aspect === 'reel' || isBeatDrop || videoClips.length > 0;
    const compositionId = forceReel ? 'GlobalGateVerticalReel' : 'GlobalGateSquareFlyer';
    const inputProps = {
      badge: payload.badge || 'SPECIAL OFFER',
      headline: payload.headline || 'GLOBAL GATE OFFER',
      subtitle: payload.subtitle || '',
      slogan: payload.slogan || '',
      badges: Array.isArray(payload.badges) ? payload.badges : [],
      productImage: payload.productImage || null,
      aiFlyerImage: payload.aiFlyerImage || null,
      videoClips,
      showcaseMedia,
      reelStyle,
      beatDropOffsetSec,
      brandLogo: inlineBrandLogo,
      designMode: payload.designMode || 'studio',
      audioSrc: inlineAudioSrc,
      theme: payload.theme || 'universal',
      aspect: forceReel ? 'reel' : aspect,
    };

    const composition = await selectComposition({
      serveUrl: cachedRemotionServeUrl,
      id: compositionId,
      inputProps,
    });

    let dynamicDuration = composition.durationInFrames;
    if (isBeatDrop) {
      const fpsVal = composition.fps || 30;
      const hookFrames = Math.round(beatDropOffsetSec * fpsVal);
      let afterFrames = 0;
      for (let i = 1; i < showcaseMedia.length; i++) {
        const it = showcaseMedia[i];
        const s = Math.max(0, Number(it?.startSec) || 0);
        const e = Math.max(0, Number(it?.endSec) || 0);
        afterFrames += (e > s)
          ? Math.max(Math.round(0.5 * fpsVal), Math.min(Math.round(4.0 * fpsVal), Math.round((e - s) * fpsVal)))
          : Math.round(1.0 * fpsVal);
      }
      dynamicDuration = Math.min(900, hookFrames + afterFrames + Math.round(2.0 * fpsVal));
    } else if (videoClips.length > 0) {
      dynamicDuration = Math.min(450, videoClips.length * 90 + 60);
    }

    await renderMedia({
      composition: { ...composition, durationInFrames: dynamicDuration },
      serveUrl: cachedRemotionServeUrl,
      codec: 'h264',
      outputLocation: saveRes.filePath,
      inputProps,
    });

    return { success: true, filePath: saveRes.filePath };
  } catch (err) {
    console.error('[Marketing MP4] Export failed:', err);
    return { success: false, error: err.message || 'MP4 export failed' };
  }
});



