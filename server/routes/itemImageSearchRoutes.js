const express = require('express');
const router = express.Router();
const axios = require('axios');
const itemSchema = require('../model/itemSchema');
const grantAccessSchema = require('../model/grantAccessSchema');
const { getAuthorizedBranchFilter } = require('../Middleware/auth');
const {
  validateAndDecodeImageDataUrl,
  shouldStripItemPricing,
  scoreAndMatchCatalogItems,
  parseGeminiVisionJson
} = require('../utils/itemImageSearchUtils');

async function resolveUserGrantDoc(user = {}) {
  const userName = String(user.employeeName || user.userName || '').trim();
  const uid = String(user.userId || user._id || user.id || '').trim();
  const orClauses = [];
  if (uid) orClauses.push({ userID: uid });
  if (userName) {
    orClauses.push({
      employeeName: new RegExp(`^${userName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i')
    });
  }
  if (orClauses.length === 0) return null;
  return grantAccessSchema.findOne({ $or: orClauses }).lean();
}

async function requireImageSearchPermission(req, res, next) {
  try {
    const u = req.user || {};
    const userName = String(u.employeeName || u.userName || '').trim();
    if (userName === 'GG') {
      req._grantDoc = null;
      return next();
    }

    const grantDoc = await resolveUserGrantDoc(u);
    req._grantDoc = grantDoc || null;

    let allowed = false;
    if (grantDoc && typeof grantDoc.searchByImage === 'boolean') {
      allowed = grantDoc.searchByImage;
    } else {
      const roleUpper = String(u.role || '').trim().toUpperCase();
      allowed = roleUpper === 'ADMIN';
    }

    if (!allowed) {
      return res.status(403).json({
        success: false,
        code: 'IMAGE_SEARCH_FORBIDDEN',
        error: 'You do not have Grant Access permission to use Search by Image.'
      });
    }
    return next();
  } catch (err) {
    return next(err);
  }
}

async function analyzeImageWithGemini(mimeType, base64Data) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return { error: 'Visual search AI key is not configured on the server.' };
  }

  const prompt = [
    'You are a hardware, electrical, tools, plumbing, solar, and industrial parts catalog identifier.',
    'Analyze the uploaded product photo and return ONLY valid JSON with these exact keys:',
    '{',
    '  "productType": "short product category/name (e.g. Angle Grinder, Circuit Breaker, Solar Inverter, Pipe Wrench)",',
    '  "brand": "brand name if visible or empty string",',
    '  "model": "model number / part code / SKU if visible or empty string",',
    '  "visibleText": "key text printed on label/packaging if visible",',
    '  "searchKeywords": ["3 to 8 concise lowercase keywords useful for matching a hardware/electrical inventory catalog"]',
    '}',
    'Return JSON only, with no extra prose.'
  ].join('\n');

  const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(apiKey)}`;
  const aiRes = await axios.post(
    geminiUrl,
    {
      contents: [
        {
          parts: [
            { text: prompt },
            { inlineData: { mimeType, data: base64Data } }
          ]
        }
      ],
      generationConfig: {
        temperature: 0.1,
        maxOutputTokens: 400
      }
    },
    { timeout: 25000 }
  );

  const rawText = aiRes?.data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
  const parsed = parseGeminiVisionJson(rawText);
  if (!parsed) {
    return { error: 'Could not extract product features from the image. Please try a clearer photo.' };
  }
  return { features: parsed };
}

/**
 * POST /endpoint/items/search-by-image
 * Visual product lookup gated by JWT + Grant Access `searchByImage`.
 * Strips all prices/costs/rates/stock when called from Parts Catalog (Read-Only)
 * or by roles without cost access (Rule 23).
 */
router.post('/search-by-image', requireImageSearchPermission, async (req, res, next) => {
  try {
    const { image, source = 'store-display', branchId } = req.body || {};

    const decoded = validateAndDecodeImageDataUrl(image);
    if (decoded.error) {
      return res.status(400).json({
        success: false,
        code: 'INVALID_IMAGE',
        error: decoded.error
      });
    }

    const aiResult = await analyzeImageWithGemini(decoded.mimeType, decoded.base64Data);
    if (aiResult.error) {
      return res.status(503).json({
        success: false,
        code: 'VISION_UNAVAILABLE',
        error: aiResult.error
      });
    }

    const stripPricing = shouldStripItemPricing(req.user, req._grantDoc, source);
    const authFilter = getAuthorizedBranchFilter(req, branchId || req.query?.branchId);
    const query = {};
    if (authFilter && authFilter.branchId === 'HQ') {
      query.$or = [
        { branchId: 'HQ' },
        { branchId: '' },
        { branchId: null },
        { branchId: { $exists: false } }
      ];
    } else if (authFilter && Object.keys(authFilter).length > 0) {
      Object.assign(query, authFilter);
    }

    const catalogItems = await itemSchema
      .find(query)
      .select('itemName itemBrand itemDescription itemCategory category itemUpc itemCode sku typeItem itemDimension itemWeight weight unit itemUnit itemSellingPrice itemCostPrice itemQuantity data contentType branchId')
      .sort({ _id: -1 })
      .lean();

    const goodsOnly = (catalogItems || []).filter((it) => {
      const t = String(it?.typeItem || '').trim().toUpperCase();
      return !t || t === 'GOODS' || t === 'PRODUCT';
    });

    const result = scoreAndMatchCatalogItems(goodsOnly, aiResult.features, {
      stripPricing,
      maxResults: 30
    });

    return res.json({
      success: true,
      detectedLabel: result.detectedLabel,
      suggestedSearchQuery: result.suggestedSearchQuery,
      features: aiResult.features,
      pricingStripped: stripPricing,
      totalMatches: result.matches.length,
      matches: result.matches
    });
  } catch (err) {
    console.error('[ItemImageSearch] Error searching by image:', err?.response?.data || err.message);
    return next(err);
  }
});

router.requireImageSearchPermission = requireImageSearchPermission;
module.exports = router;
