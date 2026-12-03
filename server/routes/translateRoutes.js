const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');

/**
 * POST /api/translate/french
 * Translates an array of English item names / descriptions to uppercase French
 * for Quotation & Invoice French PDF prints. Falls back gracefully if Gemini API
 * key is not configured so client-side dictionary translation takes over.
 */
router.post('/french', authenticate, async (req, res) => {
  try {
    const rawTexts = Array.isArray(req.body?.texts) ? req.body.texts : [];
    const texts = rawTexts
      .filter((t) => typeof t === 'string' && t.trim().length > 0)
      .slice(0, 100)
      .map((t) => t.trim().slice(0, 500));

    if (!texts.length) {
      return res.json({ success: true, translations: {} });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || typeof fetch !== 'function') {
      return res.json({ success: true, source: 'client-fallback', translations: {} });
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 4000);

    const prompt = [
      'Translate each English commercial/technical line item string into crisp, natural UPPERCASE French for a B2B engineering, solar, construction, HVAC, and hardware invoice/quotation in DR Congo.',
      'Preserve model numbers, SKUs, brand names, dimensions (e.g. 5KVA, 4X2, 16A, 220V, IP66), and numbers exactly.',
      'Return ONLY a JSON object mapping each exact input string to its UPPERCASE French translation.',
      `Inputs: ${JSON.stringify(texts)}`,
    ].join('\n');

    const resp = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { temperature: 0.1, responseMimeType: 'application/json' },
        }),
      }
    );
    clearTimeout(timer);

    if (!resp.ok) {
      return res.json({ success: true, source: 'client-fallback', translations: {} });
    }

    const json = await resp.json();
    const text = json?.candidates?.[0]?.content?.parts?.[0]?.text;
    const parsed = text ? JSON.parse(text) : {};
    const translations = {};
    for (const orig of texts) {
      if (parsed && typeof parsed[orig] === 'string' && parsed[orig].trim()) {
        translations[orig] = parsed[orig].trim().toUpperCase();
      }
    }

    return res.json({ success: true, source: 'gemini', translations });
  } catch (_err) {
    return res.json({ success: true, source: 'client-fallback', translations: {} });
  }
});

module.exports = router;
