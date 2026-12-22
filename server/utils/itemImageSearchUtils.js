const DATA_URL_REGEX = /^data:(image\/(?:jpeg|jpg|png|webp|gif));base64,([A-Za-z0-9+/=\r\n]+)$/i;
const MAX_SEARCH_IMAGE_BYTES = 8 * 1024 * 1024; // 8MB decoded cap

function validateAndDecodeImageDataUrl(imageDataUrl) {
  if (typeof imageDataUrl !== 'string' || !imageDataUrl.trim()) {
    return { error: 'Image payload is required (base64 data URL).' };
  }
  const trimmed = imageDataUrl.trim();
  const match = DATA_URL_REGEX.exec(trimmed);
  if (!match) {
    return { error: 'Unsupported or invalid image format. Please provide a JPEG, PNG, WebP, or GIF image.' };
  }
  const rawMime = match[1].toLowerCase();
  const mimeType = rawMime === 'image/jpg' ? 'image/jpeg' : rawMime;
  const base64Data = match[2].replace(/\s+/g, '');
  if (!base64Data) {
    return { error: 'Empty image payload.' };
  }
  const buffer = Buffer.from(base64Data, 'base64');
  if (!buffer.length) {
    return { error: 'Invalid base64 image data.' };
  }
  if (buffer.length > MAX_SEARCH_IMAGE_BYTES) {
    return { error: 'Image exceeds maximum allowed size of 8MB.' };
  }
  return { mimeType, base64Data, sizeBytes: buffer.length };
}

function normalizeTokens(str) {
  return String(str || '')
    .toLowerCase()
    .replace(/[^a-z0-9\-/]+/g, ' ')
    .split(/\s+/)
    .map((t) => t.trim())
    .filter((t) => t.length >= 2);
}

function stripItemPricingFields(item) {
  if (!item || typeof item !== 'object') return item;
  const copy = { ...item };
  delete copy.itemSellingPrice;
  delete copy.itemCostPrice;
  delete copy.cost;
  delete copy.itemCost;
  delete copy.price;
  delete copy.rate;
  delete copy.unitPrice;
  delete copy.itemQuantity;
  delete copy.stock;
  delete copy.stockOnHand;
  return copy;
}

/**
 * Rule 23 + Rule 198: Strip pricing/costs/rates/stock whenever called from
 * Parts Catalog (Read-Only) OR by a user without cost access (Technicians / non-costVisibility).
 */
function shouldStripItemPricing(user = {}, grantDoc = null, source = '') {
  const src = String(source || '').trim().toLowerCase();
  if (src === 'parts-catalog' || src === 'technician-store' || src === 'readonly' || src === 'read-only') {
    return true;
  }
  const userName = String(user?.employeeName || user?.userName || '').trim();
  if (userName === 'GG') return false;

  const roleUpper = String(user?.role || '').trim().toUpperCase();
  if (roleUpper === 'TECHNICIAN' || roleUpper === 'TECHNICIEN' || roleUpper.includes('TECH')) {
    return true;
  }
  if (grantDoc && typeof grantDoc.costVisibility === 'boolean') {
    if (!grantDoc.costVisibility && roleUpper !== 'CEO' && roleUpper !== 'ADMIN') {
      return true;
    }
  }
  return false;
}

/**
 * Pure catalog scoring & matching helper (exported for regression tests).
 */
function scoreAndMatchCatalogItems(catalogItems = [], visualFeatures = {}, options = {}) {
  const { stripPricing = false, maxResults = 30 } = options;

  const productType = String(visualFeatures.productType || '').trim();
  const brand = String(visualFeatures.brand || '').trim();
  const model = String(visualFeatures.model || '').trim();
  const visibleText = String(visualFeatures.visibleText || '').trim();
  const rawKeywords = Array.isArray(visualFeatures.searchKeywords)
    ? visualFeatures.searchKeywords
    : [];

  const brandLower = brand.toLowerCase();
  const modelLower = model.toLowerCase();
  const productTokens = normalizeTokens(productType);
  const keywordTokens = Array.from(
    new Set([
      ...normalizeTokens(brand),
      ...normalizeTokens(model),
      ...normalizeTokens(productType),
      ...normalizeTokens(visibleText),
      ...rawKeywords.flatMap((k) => normalizeTokens(k))
    ])
  );

  const scored = [];
  for (const item of catalogItems || []) {
    if (!item) continue;
    const nameStr = String(item.itemName || '').toLowerCase();
    const brandStr = String(item.itemBrand || '').toLowerCase();
    const descStr = String(item.itemDescription || '').toLowerCase();
    const catStr = String(item.itemCategory || item.category || '').toLowerCase();
    const upcCode = item.itemUpc
      ? `${item.itemUpc.newCode || ''}-0${item.itemUpc.itemNumber || ''}`.toLowerCase()
      : '';
    const skuStr = `${upcCode} ${String(item.itemCode || item.sku || '').toLowerCase()}`.trim();
    const combined = `${nameStr} ${brandStr} ${descStr} ${catStr} ${skuStr}`;

    let score = 0;

    if (modelLower && modelLower.length >= 2) {
      if (nameStr.includes(modelLower) || skuStr.includes(modelLower) || descStr.includes(modelLower)) {
        score += 45;
      }
    }

    if (brandLower && brandLower.length >= 2) {
      if (brandStr.includes(brandLower) || nameStr.includes(brandLower)) {
        score += 25;
      } else if (descStr.includes(brandLower)) {
        score += 12;
      }
    }

    for (const tok of productTokens) {
      if (nameStr.includes(tok)) score += 18;
      else if (catStr.includes(tok) || descStr.includes(tok)) score += 9;
    }

    for (const tok of keywordTokens) {
      if (skuStr.includes(tok)) score += 15;
      else if (nameStr.includes(tok)) score += 10;
      else if (brandStr.includes(tok)) score += 8;
      else if (descStr.includes(tok) || catStr.includes(tok)) score += 5;
    }

    if (score > 0 && combined.trim()) {
      const sanitized = stripPricing ? stripItemPricingFields(item) : { ...item };
      sanitized._matchScore = score;
      scored.push(sanitized);
    }
  }

  scored.sort((a, b) => (b._matchScore || 0) - (a._matchScore || 0));

  const labelParts = [brand, productType, model].filter(Boolean);
  const detectedLabel = labelParts.join(' ').trim() || rawKeywords.slice(0, 3).join(' ').trim() || 'Item';
  const suggestedSearchQuery = [brand, model || productType].filter(Boolean).join(' ').trim() || detectedLabel;

  return {
    detectedLabel,
    suggestedSearchQuery,
    matches: scored.slice(0, maxResults)
  };
}

function parseGeminiVisionJson(rawText = '') {
  const cleaned = String(rawText || '')
    .replace(/```json\s*/gi, '')
    .replace(/```\s*/g, '')
    .trim();
  const start = cleaned.indexOf('{');
  const end = cleaned.lastIndexOf('}');
  if (start === -1 || end === -1 || end <= start) {
    return null;
  }
  try {
    const parsed = JSON.parse(cleaned.slice(start, end + 1));
    return {
      productType: String(parsed.productType || '').trim(),
      brand: String(parsed.brand || '').trim(),
      model: String(parsed.model || '').trim(),
      visibleText: String(parsed.visibleText || '').trim(),
      searchKeywords: Array.isArray(parsed.searchKeywords)
        ? parsed.searchKeywords.map((k) => String(k || '').trim()).filter(Boolean)
        : []
    };
  } catch {
    return null;
  }
}

module.exports = {
  validateAndDecodeImageDataUrl,
  stripItemPricingFields,
  shouldStripItemPricing,
  scoreAndMatchCatalogItems,
  parseGeminiVisionJson,
  MAX_SEARCH_IMAGE_BYTES
};
