/**
 * authSession.js (Rule 220 & Rule 221)
 *
 * Ensures active authentication credentials (`token`, `user`, `currentUserName`)
 * live STRICTLY in `sessionStorage` (cleared automatically whenever the browser tab,
 * Electron desktop app, or Android app closes) so every fresh launch lands on the
 * Option 3 Login Form and asks for the password.
 *
 * Rule 221: In Electron, active session credentials are also synced strictly in
 * main-process RAM (via `window.electron.syncAuthSession` / `getAuthSessionSync`,
 * never written to disk) so SHIFT + Click / Window -> New Window opens the exact
 * target route without prompting for re-login while the app is running.
 *
 * "Remember Me" stores ONLY `Check` and `UserNameInfo` in `localStorage`.
 * Legacy `token`, `user`, `currentUserName`, and `UserPassInfo` entries found in
 * `localStorage` are purged immediately on startup.
 */
export const SESSION_AUTH_KEYS = new Set(['token', 'user', 'currentUserName']);
const BANNED_LOCAL_KEYS = ['token', 'user', 'currentUserName', 'UserPassInfo'];

let installed = false;

function syncSessionToElectronRam(rawGet, sessionStore) {
  try {
    if (typeof window === 'undefined' || typeof window.electron?.syncAuthSession !== 'function') return;
    const token = rawGet.call(sessionStore, 'token');
    const user = rawGet.call(sessionStore, 'user');
    const currentUserName = rawGet.call(sessionStore, 'currentUserName');
    if (token) {
      window.electron.syncAuthSession({
        token,
        user: user || '',
        currentUserName: currentUserName || '',
      });
    } else {
      window.electron.syncAuthSession(null);
    }
  } catch (_) {}
}

export function clearLegacyLocalAuth(rawRemoveItem, localStore) {
  if (!localStore || typeof rawRemoveItem !== 'function') return;
  for (const key of BANNED_LOCAL_KEYS) {
    try {
      rawRemoveItem.call(localStore, key);
    } catch (_) {}
  }
}

export function installSessionOnlyAuthStorage() {
  if (installed || typeof window === 'undefined') return;
  installed = true;

  const proto = window.Storage && window.Storage.prototype;
  const localStore = window.localStorage;
  const sessionStore = window.sessionStorage;
  if (!proto || !localStore || !sessionStore) return;

  const rawGet = proto.getItem;
  const rawSet = proto.setItem;
  const rawRemove = proto.removeItem;

  // Purge any legacy saved tokens or passwords from localStorage immediately on cold launch
  clearLegacyLocalAuth(rawRemove, localStore);

  // Rule 221: Hydrate sessionStorage synchronously from Electron main-process RAM
  // when opened via SHIFT + Click or New Window in an already-authenticated app session.
  // On a fresh cold launch, main-process RAM holds `null`, so Login form is always shown.
  try {
    if (!rawGet.call(sessionStore, 'token') && typeof window.electron?.getAuthSessionSync === 'function') {
      const inherited = window.electron.getAuthSessionSync();
      if (inherited && inherited.token) {
        rawSet.call(sessionStore, 'token', inherited.token);
        if (inherited.user) rawSet.call(sessionStore, 'user', inherited.user);
        if (inherited.currentUserName) rawSet.call(sessionStore, 'currentUserName', inherited.currentUserName);
      }
    }
  } catch (_) {}

  proto.getItem = function patchedGetItem(key) {
    const k = String(key);
    if (this === localStore) {
      if (k === 'UserPassInfo') return null;
      if (SESSION_AUTH_KEYS.has(k)) {
        return rawGet.call(sessionStore, k);
      }
    }
    return rawGet.call(this, key);
  };

  proto.setItem = function patchedSetItem(key, value) {
    const k = String(key);
    if (this === localStore) {
      if (k === 'UserPassInfo') {
        rawRemove.call(localStore, 'UserPassInfo');
        return;
      }
      if (SESSION_AUTH_KEYS.has(k)) {
        rawRemove.call(localStore, k);
        const res = rawSet.call(sessionStore, k, value);
        syncSessionToElectronRam(rawGet, sessionStore);
        return res;
      }
    }
    const res = rawSet.call(this, key, value);
    if (this === sessionStore && SESSION_AUTH_KEYS.has(k)) {
      syncSessionToElectronRam(rawGet, sessionStore);
    }
    return res;
  };

  proto.removeItem = function patchedRemoveItem(key) {
    const k = String(key);
    if (this === localStore && SESSION_AUTH_KEYS.has(k)) {
      rawRemove.call(localStore, k);
      const res = rawRemove.call(sessionStore, k);
      syncSessionToElectronRam(rawGet, sessionStore);
      return res;
    }
    const res = rawRemove.call(this, key);
    if (this === sessionStore && SESSION_AUTH_KEYS.has(k)) {
      syncSessionToElectronRam(rawGet, sessionStore);
    }
    return res;
  };
}

export function clearAuthSession() {
  if (typeof window === 'undefined') return;
  try {
    SESSION_AUTH_KEYS.forEach((k) => {
      window.sessionStorage?.removeItem(k);
    });
    // Rule 243: Purge cross-tenant cached notifications & message badges on logout/switch
    ['ArrayNotification', 'badgeNotification', 'badgeMessage', 'lastSeenMessageId'].forEach((k) => {
      window.localStorage?.removeItem(k);
    });
    if (typeof window.electron?.syncAuthSession === 'function') {
      window.electron.syncAuthSession(null);
    }
  } catch (_) {}
}
