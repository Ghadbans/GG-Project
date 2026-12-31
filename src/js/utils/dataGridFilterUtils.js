/**
 * Shared DataGrid Server-Filter & Null-Safe Electron Iframe Print Utilities (Rule 256)
 */

/**
 * Extracts normalized search & column filter parameters from a MUI DataGrid FilterModel.
 * Handles both `quickFilterValues` (SEARCH... bar) and `items` (FILTERS panel).
 */
export function extractDataGridFilterParams(filterModel) {
  const quickValues = Array.isArray(filterModel?.quickFilterValues) ? filterModel.quickFilterValues : [];
  const searchTerm = quickValues.join(' ').trim();

  const items = Array.isArray(filterModel?.items) ? filterModel.items : [];
  const activeItem = items.find((it) => {
    if (!it || !it.field) return false;
    const op = String(it.operator || 'contains').toLowerCase();
    if (op === 'isempty' || op === 'isnotempty') return true;
    if (Array.isArray(it.value)) {
      return it.value.some((v) => v !== undefined && v !== null && String(v).trim() !== '');
    }
    return it.value !== undefined && it.value !== null && String(it.value).trim() !== '';
  });

  const normalizedVal = !activeItem
    ? ''
    : Array.isArray(activeItem.value)
      ? activeItem.value.map((v) => String(v ?? '').trim()).filter(Boolean).join(',')
      : (activeItem.value !== undefined && activeItem.value !== null ? String(activeItem.value).trim() : '');

  return {
    searchTerm,
    filterField: activeItem ? String(activeItem.field).trim() : '',
    filterOperator: activeItem ? String(activeItem.operator || 'contains').trim() : 'contains',
    filterValue: normalizedVal
  };
}

/**
 * Appends `filterField`, `filterOperator`, and `filterValue` query params when active.
 */
export function buildFilterQueryString({ filterField = '', filterOperator = 'contains', filterValue = '' } = {}) {
  const field = String(filterField || '').trim();
  const op = String(filterOperator || 'contains').trim();
  const val = String(filterValue || '').trim();
  if (!field) return '';
  const opLower = op.toLowerCase();
  if (opLower !== 'isempty' && opLower !== 'isnotempty' && !val) return '';
  return `&filterField=${encodeURIComponent(field)}&filterOperator=${encodeURIComponent(op)}&filterValue=${encodeURIComponent(val)}`;
}

/**
 * Null-safe hidden iframe HTML print helper (works cleanly in Electron Desktop & Web
 * without calling window.open(), which returns null in Electron).
 */
export function printHtmlViaIframe({ html, title = 'Document', onError } = {}) {
  try {
    const iframe = document.createElement('iframe');
    iframe.style.position = 'fixed';
    iframe.style.right = '0';
    iframe.style.bottom = '0';
    iframe.style.width = '0';
    iframe.style.height = '0';
    iframe.style.border = '0';
    iframe.style.visibility = 'hidden';
    document.body.appendChild(iframe);

    const frameWin = iframe.contentWindow;
    const frameDoc = frameWin?.document || iframe.contentDocument;
    if (!frameDoc || !frameWin) {
      if (iframe.parentNode) iframe.parentNode.removeChild(iframe);
      window.print();
      return;
    }

    frameDoc.open();
    frameDoc.write(html || `<!DOCTYPE html><html><head><title>${title}</title></head><body></body></html>`);
    frameDoc.close();

    setTimeout(() => {
      try {
        frameWin.focus();
        frameWin.print();
      } catch (err) {
        console.error('Iframe print error:', err);
        if (typeof onError === 'function') onError(err);
      } finally {
        setTimeout(() => {
          if (iframe.parentNode) iframe.parentNode.removeChild(iframe);
        }, 1500);
      }
    }, 250);
  } catch (err) {
    console.error('Iframe print setup error:', err);
    if (typeof onError === 'function') onError(err);
  }
}

/**
 * Null-safe hidden iframe attachment print helper for PDFs and images (Electron Desktop & Web).
 */
export function printAttachmentViaIframe({ fileUrl, fileName = 'Attachment', isPdf = false, isImage = false, onError, onCleanup } = {}) {
  if (!fileUrl) return;
  try {
    const iframe = document.createElement('iframe');
    iframe.style.position = 'fixed';
    iframe.style.right = '0';
    iframe.style.bottom = '0';
    iframe.style.width = '0';
    iframe.style.height = '0';
    iframe.style.border = '0';
    iframe.style.visibility = 'hidden';
    document.body.appendChild(iframe);

    const cleanup = () => {
      setTimeout(() => {
        if (iframe.parentNode) iframe.parentNode.removeChild(iframe);
        if (typeof onCleanup === 'function') onCleanup();
      }, 2000);
    };

    if (isPdf) {
      iframe.onload = () => {
        try {
          iframe.contentWindow?.focus();
          iframe.contentWindow?.print();
        } catch (err) {
          console.error('PDF iframe print error:', err);
          if (typeof onError === 'function') onError(err);
        } finally {
          cleanup();
        }
      };
      iframe.src = fileUrl;
      return;
    }

    const frameWin = iframe.contentWindow;
    const frameDoc = frameWin?.document || iframe.contentDocument;
    if (!frameDoc || !frameWin) {
      cleanup();
      return;
    }

    const safeTitle = String(fileName || 'Attachment')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');

    frameDoc.open();
    frameDoc.write(`<!DOCTYPE html><html><head><title>${safeTitle}</title><style>@page{size:auto;margin:10mm;}body{margin:0;display:flex;justify-content:center;align-items:center;min-height:100vh;background:#fff;}img{max-width:100%;max-height:100vh;object-fit:contain;}</style></head><body></body></html>`);
    frameDoc.close();

    if (isImage) {
      const img = frameDoc.createElement('img');
      img.src = fileUrl;
      img.onload = () => {
        try {
          frameWin.focus();
          frameWin.print();
        } catch (err) {
          if (typeof onError === 'function') onError(err);
        } finally {
          cleanup();
        }
      };
      img.onerror = () => cleanup();
      frameDoc.body.appendChild(img);
    } else {
      iframe.src = fileUrl;
      iframe.onload = () => {
        try {
          frameWin.focus();
          frameWin.print();
        } catch (err) {
          if (typeof onError === 'function') onError(err);
        } finally {
          cleanup();
        }
      };
    }
  } catch (err) {
    console.error('Attachment print error:', err);
    if (typeof onError === 'function') onError(err);
  }
}
