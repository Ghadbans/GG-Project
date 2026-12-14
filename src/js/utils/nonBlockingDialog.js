import { toast } from 'react-toastify';

let confirmListener = null;

export function registerConfirmListener(fn) {
  confirmListener = typeof fn === 'function' ? fn : null;
  return () => {
    if (confirmListener === fn) confirmListener = null;
  };
}

function toText(msg) {
  if (msg == null) return '';
  if (typeof msg === 'string') return msg;
  if (msg instanceof Error) return msg.message || String(msg);
  if (typeof msg === 'object' && msg.message) return String(msg.message);
  return String(msg);
}

export function notifyError(message) {
  toast.error(toText(message) || 'An error occurred.', { autoClose: 5000 });
}

export function notifyWarning(message) {
  toast.warn(toText(message), { autoClose: 4500 });
}

export function notifyInfo(message) {
  toast.info(toText(message), { autoClose: 4000 });
}

export function notifySuccess(message) {
  toast.success(toText(message), { autoClose: 3500 });
}

/**
 * Non-blocking confirmation dialog backed by <GlobalConfirmDialog /> in App.js.
 * Replaces native window.confirm() which steals keyboard focus in Electron Windows.
 * @param {string | { title?: string, message: string, confirmText?: string, cancelText?: string, severity?: 'error'|'warning'|'info' }} input
 * @returns {Promise<boolean>}
 */
export function confirmAction(input) {
  const opts = typeof input === 'string'
    ? { message: input }
    : (input || { message: 'Are you sure you want to continue?' });

  if (typeof confirmListener === 'function') {
    return new Promise((resolve) => {
      confirmListener({
        title: opts.title || 'Confirm Action',
        message: toText(opts.message || 'Are you sure you want to continue?'),
        confirmText: opts.confirmText || 'Confirm',
        cancelText: opts.cancelText || 'Cancel',
        severity: opts.severity || 'warning',
        resolve,
      });
    });
  }
  return Promise.resolve(false);
}
