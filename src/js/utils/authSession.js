/**
 * authSession.js (Rule 220)
 *
 * Ensures active authentication credentials (`token`, `user`, `currentUserName`)
 * live STRICTLY in `sessionStorage` (cleared automatically whenever the browser tab,
 * Electron desktop app, or Android app closes) so every fresh launch lands on the
 * Option 3 Login Form and asks for the password.
 *
 * "Remember Me" stores ONLY `Check` and `UserNameInfo` in `localStorage`.
 * Legacy `token`, `user`, `currentUserName`, and `UserPassInfo` entries found in
 * `localStorage` are purged immediately on startup.
 */
export const SESSION_AUTH_KEYS = new Set(['token', 'user', 'currentUserName']);
const BANNED_LOCAL_KEYS = ['token', 'user', 'currentUserName', 'UserPassInfo'];

let installed = false;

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
        return rawSet.call(sessionStore, k, value);
      }
    }
    return rawSet.call(this, key, value);
  };

  proto.removeItem = function patchedRemoveItem(key) {
    const k = String(key);
    if (this === localStore && SESSION_AUTH_KEYS.has(k)) {
      rawRemove.call(localStore, k);
      return rawRemove.call(sessionStore, k);
    }
    return rawRemove.call(this, key);
  };
}

export function clearAuthSession() {
  if (typeof window === 'undefined') return;
  try {
    SESSION_AUTH_KEYS.forEach((k) => {
      window.sessionStorage?.removeItem(k);
    });
  } catch (_) {}
}
