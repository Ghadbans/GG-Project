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

function buildVisionModelFallbackList() {
  const models = [];
  const envModel = String(process.env.GEMINI_VISION_MODEL || '').trim();
  if (envModel) models.push(envModel);
  const defaults = [
    'gemini-2.5-flash',
    'gemini-2.5-flash-lite',
    'gemini-flash-latest',
    'gemini-2.0-flash'
  ];
  for (const m of defaults) {
    if (!models.includes(m)) models.push(m);
  }
  return models;
}

async function analyzeImageWithGemini(mimeType, base64Data, httpPost = axios.post) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return { error: 'Visual search AI key is not configured on the server.', statusCode: 503 };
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

  const modelsToTry = buildVisionModelFallbackList();
  let lastStatus = null;
  let lastApiMessage = '';

  for (const model of modelsToTry) {
    const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;
    try {
      const aiRes = await httpPost(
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
        {
          timeout: 25000,
          validateStatus: () => true
        }
      );

      const status = Number(aiRes?.status || 0);
      if (status >= 200 && status < 300) {
        const rawText = aiRes?.data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
        const parsed = parseGeminiVisionJson(rawText);
        if (parsed) {
          return { features: parsed, model };
        }
        console.warn(`[ItemImageSearch] Gemini model "${model}" returned non-JSON response.`);
        lastStatus = status;
        lastApiMessage = 'Unparseable vision response';
        continue;
      }

      const apiErrMsg = String(aiRes?.data?.error?.message || aiRes?.statusText || 'Unknown upstream error').trim();
      console.error(`[ItemImageSearch] Gemini model "${model}" failed (HTTP ${status}): ${apiErrMsg}`);
      lastStatus = status;
      lastApiMessage = apiErrMsg;

      // Fall back to next model on 404 (retired/unavailable model), 429 (quota/rate limit), or 5xx
      if (status === 404 || status === 429 || status >= 500) {
        continue;
      }
      // For auth/permission/bad-request errors (400, 401, 403), stop trying further models
      break;
    } catch (netErr) {
      const status = Number(netErr?.response?.status || 0);
      const apiErrMsg = String(netErr?.response?.data?.error?.message || netErr?.message || 'Network error')
        .replace(/key=[^&\s]+/gi, 'key=[REDACTED]');
      console.error(`[ItemImageSearch] Gemini model "${model}" request error${status ? ` (HTTP ${status})` : ''}: ${apiErrMsg}`);
      lastStatus = status || 502;
      lastApiMessage = apiErrMsg;
      if (status === 404 || status === 429 || status >= 500 || !status) {
        continue;
      }
      break;
    }
  }

  if (lastStatus === 401 || lastStatus === 403) {
    return {
      error: 'Visual search API key is invalid or lacks permission. Please verify GEMINI_API_KEY on the server.',
      statusCode: 502
    };
  }
  if (lastStatus === 429) {
    return {
      error: 'Visual search is temporarily busy (AI quota limit reached). Please try again in a moment.',
      statusCode: 503
    };
  }
  return {
    error: `Visual search could not analyze this photo right now${lastStatus ? ` (AI status ${lastStatus})` : ''}. Please try again or use text search.`,
    statusCode: 502,
    detail: lastApiMessage
  };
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
      return res.status(aiResult.statusCode || 503).json({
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
router.buildVisionModelFallbackList = buildVisionModelFallbackList;
router.analyzeImageWithGemini = analyzeImageWithGemini;
module.exports = router;
