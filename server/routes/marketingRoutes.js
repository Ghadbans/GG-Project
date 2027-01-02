const express = require('express');
const router = express.Router();
const path = require('path');
const fs = require('fs');
const { execFile } = require('child_process');
const axios = require('axios');
const FormData = require('form-data');
const GrantAccess = require('../model/grantAccessSchema');
const MarketingRecipient = require('../model/marketingRecipientSchema');
const SocialIntegration = require('../model/socialIntegrationSchema');
const { resolveTenantIntegrations, toPublicIntegrationSummary } = require('../model/socialIntegrationSchema');
const { encryptSecret, signOAuthState, verifyOAuthState } = require('../utils/integrationCrypto');
const { DEFAULT_TENANT_ID, normalizeTenantId } = require('../utils/tenantContext');
const cloudWhatsAppService = require('../services/cloudWhatsAppService');

// Path to local fb-whatsapp-agent
const AGENT_DIR = 'C:\\Users\\GG\\fb-whatsapp-agent';
const AGENT_SCRIPT = path.join(AGENT_DIR, 'agent.js');
const AGENT_FLYER = path.join(AGENT_DIR, 'generated_flyer.png');

// In-memory cache for latest generated flyer
let latestFlyerBuffer = null;
let latestFlyerMime = 'image/png';

// Fallback Facebook credentials if running on remote server
const crypto = require('crypto');
const FB_PAGE_ID = process.env.FB_PAGE_ID || '';
const FB_PAGE_ACCESS_TOKEN = process.env.FB_PAGE_ACCESS_TOKEN || '';


/**
 * Strip meta-instructions, internal AI prompts, and conversational filler, plus fix common typos
 */
function sanitizeUserBrief(raw) {
  let s = String(raw || '').trim();
  // Repeatedly strip leading conversational / prompt-instruction prefixes (e.g. "CREATE FOR ME A FLYER FOR ...")
  const prefixPattern = /^\s*(?:please\s+)?(?:can\s+you\s+)?(?:make|create|design|generate|build|write|prepare|do|give)\s+(?:for\s+me\s+|me\s+|for\s+us\s+|us\s+)?(?:a\s+|an\s+|the\s+)?(?:very\s+)?(?:pro\s*fessional|professional|clean|nice|catchy|good|luxury|beautiful|festive|modern|elegant|simple)?\s*(?:flyer|banner|poster|card|ad|advertisement|design|promo|promotion|video|reel|post|greeting|announcement)\s*(?:for|about|of|saying|with|that\s+says|:|-)?\s*(?:the\s+)?(?:my\s+|our\s+)?/i;
  for (let i = 0; i < 3; i++) {
    const next = s.replace(prefixPattern, '').trim();
    if (next === s) break;
    s = next;
  }
  // Catch residual leading "for me a flyer ..." or "me a flyer ..."
  s = s.replace(/^\s*(?:for\s+)?me\s+(?:a\s+|an\s+)?(?:flyer|poster|banner|card|video|reel|post)\s*(?:for|about|of|saying|with|:|-)?\s*/i, '');
  s = s.replace(/don'?t\s+use\s+(?:to|too)\s+much\s+text!?/gi, '');
  s = s.replace(/no\s+too\s+much\s+text!?/gi, '');
  s = s.replace(/urgent!?|fast\s+please!?|asap!?|please!?/gi, '');
  s = s.replace(/make\s+it\s+(?:pro|professional|good|clean|luxury)!?/gi, '');
  // Deterministic spellcheck for common marketing & holiday typos
  const typoFixes = [
    [/\bcristmas\b/gi, 'Christmas'],
    [/\bchirstmas\b/gi, 'Christmas'],
    [/\bchrismas\b/gi, 'Christmas'],
    [/\bxmass\b/gi, 'Christmas'],
    [/\bhapy\b/gi, 'Happy'],
    [/\bnew\s+yer\b/gi, 'New Year'],
    [/\bmery\b/gi, 'Merry'],
    [/\bmaintanance\b/gi, 'Maintenance'],
    [/\bmaintenace\b/gi, 'Maintenance'],
    [/\bsollar\b/gi, 'Solar'],
    [/\bcongratulaton(s)?\b/gi, 'Congratulations'],
    [/\bpromoton\b/gi, 'Promotion'],
    [/\bspecial\s+ofer\b/gi, 'Special Offer'],
  ];
  for (const [rx, rep] of typoFixes) {
    s = s.replace(rx, rep);
  }
  s = s.replace(/[\r\n]+/g, ' ');
  s = s.replace(/\s{2,}/g, ' ');
  return s.trim();
}

/**
 * Dynamic Campaign Mood / Category Detector (Rule 267)
 * Distinguishes warm corporate greetings / holidays / announcements from commercial sales promotions.
 */
function detectCampaignCategory(rawBrief) {
  const text = `${String(rawBrief || '')} ${sanitizeUserBrief(rawBrief)}`.toLowerCase();
  if (
    /\b(happy\s+new\s+year|new\s+year|merry\s+christmas|christmas|cristmas|noel|noël|bonne\s+ann[eé]e|joyeux\s+no[eë]l|meilleurs\s+v[oœ]ux|season'?s?\s+greeting|happy\s+holiday|eid\s+mubarak|eid\s+al|ramadan\s+kareem|ramadan\s+mubarak|congratulation|f[eé]licitation|independence\s+day|thank\s+you|warm\s+wishes|best\s+wishes|happy\s+easter|joyeuses\s+p[aâ]ques|anniversary|celebration)\b/i.test(text)
  ) {
    return 'greeting';
  }
  return 'promo';
}

/**
 * Intelligent B2B & Retail Marketing Copy Engine (Universal Products, Services & Corporate Greetings)
 */
function parseMarketingContent(rawBrief, customSlogan = '') {
  const clean = sanitizeUserBrief(rawBrief);
  const lower = `${String(rawBrief || '').toLowerCase()} ${clean.toLowerCase()}`;
  const campaignCategory = detectCampaignCategory(rawBrief);

  if (campaignCategory === 'greeting') {
    let headline = clean.split(/[.\n|;]/)[0] || 'SEASON’S GREETINGS & BEST WISHES';
    if (headline.length > 72) {
      const trimmed = headline.substring(0, 72);
      const lastSpace = trimmed.lastIndexOf(' ');
      headline = lastSpace > 32 ? trimmed.substring(0, lastSpace) : trimmed;
    }
    headline = headline.toUpperCase();
    const subtitle = 'Wishing our valued clients, partners, and community warmth, joy, and continued prosperity.';
    const finalSlogan = customSlogan ? customSlogan.trim() : 'Thank you for your trust and partnership throughout the year.';
    const fbCaption =
      `✨ **${headline}** ✨\n\n` +
      `${subtitle}\n\n` +
      `${finalSlogan}\n\n` +
      `Warm regards from the entire **Global Gate SARL** team in Kolwezi, Lualaba, DR Congo.\n` +
      `🌐 www.globalgate.sarl | 📞 +243 827 722 222\n\n` +
      `#GlobalGateSARL #Kolwezi #Lualaba #DRC #SeasonsGreetings #BestWishes`;
    const igCaption =
      `✨ ${headline} ✨\n\n` +
      `${subtitle}\n\n` +
      `${finalSlogan}\n\n` +
      `— Global Gate SARL · Kolwezi, DRC\n🌐 www.globalgate.sarl\n\n` +
      `#GlobalGateSARL #Kolwezi #Lualaba #DRC #SeasonsGreetings #WarmWishes`;
    const waCaption =
      `✨ *${headline}* ✨\n\n` +
      `${subtitle}\n\n` +
      `${finalSlogan}\n\n` +
      `Warm regards,\n*Global Gate SARL* — Kolwezi, DRC\n📞 +243 827 722 222 | 🌐 www.globalgate.sarl`;

    return {
      cleanBrief: clean,
      campaignCategory: 'greeting',
      badge: '',
      headline,
      subtitle,
      slogan: finalSlogan,
      badges: [],
      caption: fbCaption,
      captions: {
        facebook: fbCaption,
        instagram: igCaption,
        whatsapp: waCaption,
      },
    };
  }

  const isCompanyOverview = /^(?:company|my company|our company|global\s*gate|globalgate|general\s+services)?$/i.test(clean.trim()) ||
    /(?:for|about|of)\s+(?:the\s+)?(?:my|our)\s+company|company\s+flyer|global\s*gate\s+flyer/i.test(String(rawBrief || ''));
  const isService = !isCompanyOverview && /service|maintenance|repar|repair|installat|preventi|electri|depann|diagnos|climat|froid|technic|bobinage/i.test(lower);
  const isAppliance = !isCompanyOverview && /appliance|electromenag|restaurant|cuisine|four|refrigerat|frigo|congelat|kitchen|lave|blender|micro|cuisiniere|hotte/i.test(lower);
  const isTelecom = !isCompanyOverview && /walkie|talkie|radio|motorola|baofeng|vhf|uhf|comms|communicat|talky|walke/i.test(lower);
  const isSpareParts = !isCompanyOverview && /spare|piece|filtre|filter|brake|frein|courroie|belt|moteur|engine|suspension|roulement|bearing|clutch|embrayage|amortisseur/i.test(lower);
  const isLighting = !isCompanyOverview && /light|lumiere|led|lamp|lampe|projecteur|spotlight|eclairage|ampoule|floodlight|disjoncteur/i.test(lower);
  const isTools = !isCompanyOverview && /tool|outil|outillage|perceuse|drill|grinder|meuleuse|cle|wrench|securite|casque|gant|ppe|soudure/i.test(lower);
  const isConstruction = !isCompanyOverview && /concrete|block|brique|ciment|cement|carrilu|chantier|beton|chaux|fer|rebar/i.test(lower);
  const isSolar = !isCompanyOverview && /solar|solaire|inverter|onduleur|battery|batterie|panneau/i.test(lower);

  const discountMatch = clean.match(/(\d+%\s*(?:off|discount|remise))/i);
  const priceMatch = clean.match(/(\$\s*\d+(?:\.\d+)?|\d+(?:\.\d+)?\s*(?:\$|usd|fc))/i);
  let badge = discountMatch
    ? discountMatch[1].toUpperCase()
    : (priceMatch ? 'BEST PRICE' : (isCompanyOverview ? 'GLOBAL GATE SARL' : (isService ? 'CERTIFIED SERVICE' : 'SPECIAL OFFER')));

  let headline = '';
  let subtitle = '';
  let badges = [];
  let defaultSlogan = 'Professional solutions and guaranteed quality across Lualaba.';

  if (isCompanyOverview) {
    headline = 'TURNKEY ENGINEERING, SOLAR & INDUSTRIAL SOLUTIONS';
    subtitle = 'Construction, Electrical, Solar Power, Security Systems & Maintenance across Kolwezi & Lualaba.';
    defaultSlogan = 'Your trusted partner for turnkey industrial & commercial excellence.';
    badges = [
      { icon: '☀️', title: 'Solar & Power', sub: 'Inverters, batteries & grid' },
      { icon: '🏗️', title: 'Construction', sub: 'Blocks, concrete & civil works' },
      { icon: '🛡️', title: 'Security & CCTV', sub: 'Access control & telecom' },
      { icon: '🔧', title: 'Pro Maintenance', sub: 'Certified field technicians' }
    ];
  } else if (isService) {
    headline = clean.split(/[.\n|;]/)[0] || 'TECHNICAL SERVICES & MAINTENANCE';
    subtitle = 'Certified expert technicians and preventive maintenance available on-site.';
    defaultSlogan = 'Certified technicians and rapid intervention for peak reliability.';
    badges = [
      { icon: '🛠️', title: 'Certified Experts', sub: 'Experienced technicians' },
      { icon: '⚡', title: 'Fast On-Site Response', sub: 'Rapid intervention' },
      { icon: '📋', title: 'Preventive Care', sub: 'Avoid costly downtime' },
      { icon: '🛡️', title: 'Guaranteed Work', sub: 'Full service warranty' }
    ];
  } else if (isAppliance) {
    headline = clean.split(/[.\n|;]/)[0] || 'COMMERCIAL & HOME APPLIANCES';
    subtitle = 'High-performance commercial and domestic equipment built for daily heavy duty.';
    defaultSlogan = 'Commercial-grade performance built for daily heavy-duty use.';
    badges = [
      { icon: '⭐', title: 'Heavy Duty Grade', sub: 'Built for intense use' },
      { icon: '⚡', title: 'Energy Efficient', sub: 'Optimized consumption' },
      { icon: '🛡️', title: 'Full Warranty', sub: 'Complete local support' },
      { icon: '📦', title: 'In Stock Kolwezi', sub: 'Direct showroom pickup' }
    ];
  } else if (isTelecom) {
    headline = clean.split(/[.\n|;]/)[0] || 'TWO-WAY RADIOS & TELECOM';
    subtitle = 'Long-range crystal-clear communication engineered for harsh field sites.';
    defaultSlogan = 'Instant, crystal-clear communication across any distance.';
    badges = [
      { icon: '📻', title: 'Long Range Audio', sub: 'Multi-km clear signal' },
      { icon: '🔊', title: 'Noise Reduction', sub: 'Clear sound on noisy sites' },
      { icon: '🛡️', title: 'Rugged & Tough', sub: 'Weather & dust resistant' },
      { icon: '⚡', title: 'Pre-Programmed', sub: 'Ready to deploy immediately' }
    ];
  } else if (isSpareParts) {
    headline = clean.split(/[.\n|;]/)[0] || 'HEAVY-DUTY SPARE PARTS';
    subtitle = 'Precision OEM replacement parts engineered for machinery and fleet uptime.';
    defaultSlogan = 'Engineered for endurance. Keep your operations moving.';
    badges = [
      { icon: '⚙️', title: 'Heavy Duty Build', sub: 'High endurance parts' },
      { icon: '🛡️', title: 'OEM Quality', sub: 'Certified exact fit' },
      { icon: '📦', title: 'Warehouse Stock', sub: 'Immediate availability' },
      { icon: '🚀', title: 'Fast Dispatch', sub: 'Direct delivery in Kolwezi' }
    ];
  } else if (isLighting) {
    headline = clean.split(/[.\n|;]/)[0] || 'COMMERCIAL & INDUSTRIAL LIGHTING';
    subtitle = 'High-lumen, weatherproof illumination engineered for tough environments.';
    defaultSlogan = 'High-efficiency illumination built for demanding environments.';
    badges = [
      { icon: '💡', title: 'Ultra High Lumens', sub: 'Maximum visibility' },
      { icon: '🌧️', title: 'Weatherproof IP66', sub: 'All-weather certified' },
      { icon: '⚡', title: 'Low Power Draw', sub: 'High energy savings' },
      { icon: '🏢', title: 'Industrial Grade', sub: 'Long continuous lifespan' }
    ];
  } else if (isTools) {
    headline = clean.split(/[.\n|;]/)[0] || 'PROFESSIONAL HARDWARE & TOOLS';
    subtitle = 'Heavy-duty equipment and safety gear built for professional contractors.';
    defaultSlogan = 'Precision, durability and safety for professionals.';
    badges = [
      { icon: '🛠️', title: 'Pro Durability', sub: 'Contractor-grade tough' },
      { icon: '🦺', title: 'Certified Safe', sub: 'Compliance tested' },
      { icon: '👌', title: 'Ergonomic Grip', sub: 'Built for long shifts' },
      { icon: '⭐', title: 'Maximum Precision', sub: 'Guaranteed performance' }
    ];
  } else if (isConstruction) {
    headline = clean.split(/[.\n|;]/)[0] || 'PREMIUM CONSTRUCTION MATERIALS';
    subtitle = 'Strength, durability and precision for high-quality construction across Lualaba.';
    defaultSlogan = 'Superior strength and quality for lasting structures.';
    badges = [
      { icon: '💪', title: 'High Strength', sub: 'Certified load-bearing' },
      { icon: '🛡️', title: 'Long Durability', sub: 'Weather-resistant' },
      { icon: '📏', title: 'Consistent Quality', sub: 'Calibrated dimensions' },
      { icon: '🚚', title: 'Factory Dispatch', sub: 'Direct site delivery' }
    ];
  } else if (isSolar) {
    headline = clean.split(/[.\n|;]/)[0] || 'SOLAR & CLEAN ENERGY';
    subtitle = 'Reliable uninterrupted energy engineered for industrial & residential power.';
    defaultSlogan = 'Uninterrupted, reliable energy engineered for peak performance.';
    badges = [
      { icon: '☀️', title: 'High Efficiency', sub: 'Tier-1 solar tech' },
      { icon: '🔋', title: 'Deep Cycle Life', sub: 'Long-lasting batteries' },
      { icon: '⚡', title: 'Pure Sine Wave', sub: 'Protects delicate gear' },
      { icon: '🔧', title: 'Turnkey Setup', sub: 'Expert local installation' }
    ];
  } else {
    headline = clean.split(/[.\n|;]/)[0] || 'OFFICIAL PROMOTION';
    subtitle = 'Professional-grade quality and certified turnkey solutions available now.';
    defaultSlogan = 'Professional solutions and guaranteed quality across Lualaba.';
    badges = [
      { icon: '⭐', title: 'Guaranteed Quality', sub: 'Certified standards' },
      { icon: '🤝', title: 'Full Tech Support', sub: 'Dedicated service' },
      { icon: '💰', title: 'Best B2B Pricing', sub: 'Competitive terms' },
      { icon: '📍', title: 'Immediate Availability', sub: 'In stock in Kolwezi' }
    ];
  }

  if (headline.length > 78) {
    const trimmed = headline.substring(0, 78);
    const lastSpace = trimmed.lastIndexOf(' ');
    headline = lastSpace > 40 ? trimmed.substring(0, lastSpace) : trimmed;
  }
  headline = headline.toUpperCase();

  const finalSlogan = customSlogan ? customSlogan.trim() : defaultSlogan;

  const caption = '🔥 **GLOBAL GATE | EXCLUSIVE PROMOTION** 🔥\n\n' +
    '⭐ **' + headline + '** 🏷️ **' + badge + '**\n\n' +
    subtitle + '\n\n' +
    'Take advantage of our verified solutions for contractors, businesses, and homes across Kolwezi and Lualaba:\n\n' +
    badges.map(b => '🔹 **' + b.title + '**: ' + b.sub).join('\n') + '\n\n' +
    '📍 **Showroom:** Global Gate SARL, Kolwezi, Lualaba, DR Congo\n' +
    '📞 **Call / WhatsApp:** +243 827 722 222\n' +
    '💬 Contact our team today to place your order or request an official quote!\n\n' +
    '#GlobalGate #Kolwezi #Lualaba #DRC #QualityFirst #B2B #SpecialOffer';

  const captions = {
    facebook: caption,
    instagram:
      `✨ ${headline}\n\n${subtitle}\n\n` +
      badges.map(b => `${b.icon || '✅'} ${b.title} — ${b.sub}`).join('\n') +
      `\n\n📍 Global Gate SARL · Kolwezi, DRC\n📲 WhatsApp / Call: +243 827 722 222\n\n#GlobalGateSARL #Kolwezi #Lualaba #DRC #Engineering #QualityService`,
    whatsapp:
      `*GLOBAL GATE SARL — ${badge}*\n*${headline}*\n\n${subtitle}\n\n` +
      badges.map(b => `• *${b.title}*: ${b.sub}`).join('\n') +
      `\n\n📍 Kolwezi, Lualaba, DRC\n📞 Call / WhatsApp: +243 827 722 222\nReply here for an immediate quote.`,
  };

  return {
    cleanBrief: clean,
    campaignCategory: 'promo',
    badge,
    headline,
    subtitle,
    slogan: finalSlogan,
    badges,
    caption,
    captions,
  };
}

const NAIROBI_IMAGE_MODELS = [
  'gemini-nano-banana-3',
  'gemini-nano-banana-2.1',
  'gemini-3.1-flash-lite-image',
  'gemini-2.5-flash-image-preview',
  'gemini-2.0-flash-exp-image-generation',
];

function isSafeExternalReferenceUrl(rawUrl) {
  if (!rawUrl || typeof rawUrl !== 'string') return false;
  try {
    const parsed = new URL(rawUrl.trim());
    if (!['https:', 'http:'].includes(parsed.protocol)) return false;
    const host = String(parsed.hostname || '').toLowerCase();
    if (!host || host === 'localhost' || host === '::1' || host === '0.0.0.0') return false;
    if (/^(127\.|10\.|192\.168\.|169\.254\.|172\.(1[6-9]|2\d|3[0-1])\.)/.test(host)) return false;
    if (host.endsWith('.local') || host.endsWith('.internal')) return false;
    return true;
  } catch (_) {
    return false;
  }
}

/**
 * SSRF-safe Reference Link style extractor: fetches page metadata, hex color tokens & og:image,
 * then asks Gemini (using existing GEMINI_API_KEY) to summarize layout, palette, lighting & hierarchy.
 */
async function extractReferenceStyleFromUrl(referenceUrl, creativeDirection = '') {
  if (!isSafeExternalReferenceUrl(referenceUrl)) {
    return null;
  }
  const cleanUrl = referenceUrl.trim();
  let pageTitle = '';
  let pageDescription = '';
  let ogImageUrl = '';
  let paletteHexes = [];
  let styleImageInlineData = null;

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 7000);
    const resp = await fetch(cleanUrl, {
      method: 'GET',
      redirect: 'follow',
      signal: controller.signal,
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; GlobalGateNairobiStudio/1.0)',
        Accept: 'text/html,application/xhtml+xml,image/*',
      },
    });
    clearTimeout(timer);
    if (resp.ok) {
      const contentType = String(resp.headers.get('content-type') || '').toLowerCase();
      if (contentType.startsWith('image/')) {
        const arrBuf = await resp.arrayBuffer();
        if (arrBuf.byteLength > 0 && arrBuf.byteLength <= 3 * 1024 * 1024) {
          const mime = contentType.split(';')[0].trim();
          styleImageInlineData = { mimeType: mime, data: Buffer.from(arrBuf).toString('base64') };
        }
        pageTitle = cleanUrl.split('/').pop() || 'Reference Image';
      } else {
        const html = (await resp.text()).slice(0, 120000);
        const titleM = html.match(/<title[^>]*>([^<]{1,180})<\/title>/i);
        const ogTitleM = html.match(/<meta[^>]+property=["']og:title["'][^>]+content=["']([^"']{1,200})["']/i);
        const ogDescM = html.match(/<meta[^>]+(?:property=["']og:description["']|name=["']description["'])[^>]+content=["']([^"']{1,300})["']/i);
        const ogImgM = html.match(/<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']{1,500})["']/i);
        const themeColorM = html.match(/<meta[^>]+name=["']theme-color["'][^>]+content=["']([^"']{1,40})["']/i);

        pageTitle = String(ogTitleM?.[1] || titleM?.[1] || '').trim();
        pageDescription = String(ogDescM?.[1] || '').trim();
        ogImageUrl = String(ogImgM?.[1] || '').trim();

        const hexMatches = html.match(/#[0-9a-fA-F]{6}\b/g) || [];
        const freq = new Map();
        for (const hx of hexMatches) {
          const k = hx.toLowerCase();
          if (k === '#ffffff' || k === '#000000') continue;
          freq.set(k, (freq.get(k) || 0) + 1);
        }
        paletteHexes = [...freq.entries()].sort((a, b) => b[1] - a[1]).slice(0, 6).map(([k]) => k);
        if (themeColorM?.[1] && /^#[0-9a-fA-F]{3,6}$/.test(themeColorM[1].trim())) {
          paletteHexes.unshift(themeColorM[1].trim().toLowerCase());
        }
        paletteHexes = [...new Set(paletteHexes)].slice(0, 6);

        if (ogImageUrl && isSafeExternalReferenceUrl(ogImageUrl)) {
          try {
            const imgCtrl = new AbortController();
            const imgTimer = setTimeout(() => imgCtrl.abort(), 5000);
            const imgResp = await fetch(ogImageUrl, { signal: imgCtrl.signal });
            clearTimeout(imgTimer);
            if (imgResp.ok) {
              const imgCt = String(imgResp.headers.get('content-type') || '').toLowerCase();
              if (imgCt.startsWith('image/')) {
                const buf = await imgResp.arrayBuffer();
                if (buf.byteLength > 0 && buf.byteLength <= 2.5 * 1024 * 1024) {
                  styleImageInlineData = { mimeType: imgCt.split(';')[0].trim(), data: Buffer.from(buf).toString('base64') };
                }
              }
            }
          } catch (_) {}
        }
      }
    }
  } catch (_) {}

  const fallbackGuide = {
    referenceUrl: cleanUrl,
    referenceTitle: pageTitle || cleanUrl,
    colorPalette: paletteHexes.length > 0 ? paletteHexes : ['#0f172a', '#f59e0b', '#ffffff'],
    layout: 'Bold editorial hero focal point with clean high-contrast typography and generous breathing room',
    lighting: 'Crisp studio editorial lighting with subtle ambient highlights',
    typography: 'Bold geometric sans-serif headline paired with clean uppercase micro-labels',
    mood: creativeDirection ? `Matched to reference & direction: ${creativeDirection.slice(0, 140)}` : 'Modern executive commercial aesthetic',
    hasReferenceVisual: Boolean(styleImageInlineData),
    styleImageInlineData,
  };

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || typeof fetch !== 'function') {
    return fallbackGuide;
  }

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 10000);
    const parts = [
      {
        text: [
          'Analyze this marketing reference URL/visual and extract its design language (NEVER copy brand names or watermarks from the reference).',
          `Reference URL: ${cleanUrl}`,
          pageTitle ? `Page Title: ${pageTitle}` : '',
          pageDescription ? `Page Description: ${pageDescription}` : '',
          paletteHexes.length > 0 ? `Detected Hex Palette: ${paletteHexes.join(', ')}` : '',
          creativeDirection ? `User Creative Direction: ${creativeDirection}` : '',
          'Return ONLY valid JSON with keys: layout, colorPalette (array of 3-5 hex strings), lighting, typography, mood, visualHierarchy.',
        ].filter(Boolean).join('\n'),
      },
    ];
    if (styleImageInlineData) {
      parts.push({ inlineData: styleImageInlineData });
    }
    const resp = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          contents: [{ parts }],
          generationConfig: { temperature: 0.4, responseMimeType: 'application/json' },
        }),
      }
    );
    clearTimeout(timer);
    if (resp.ok) {
      const json = await resp.json();
      const text = json?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (text) {
        const parsed = JSON.parse(text);
        return {
          ...fallbackGuide,
          layout: String(parsed.layout || fallbackGuide.layout),
          colorPalette: Array.isArray(parsed.colorPalette) && parsed.colorPalette.length > 0 ? parsed.colorPalette.slice(0, 6) : fallbackGuide.colorPalette,
          lighting: String(parsed.lighting || fallbackGuide.lighting),
          typography: String(parsed.typography || fallbackGuide.typography),
          mood: String(parsed.mood || fallbackGuide.mood),
          visualHierarchy: String(parsed.visualHierarchy || ''),
        };
      }
    }
  } catch (_) {}

  return fallbackGuide;
}

function buildNairobiStudioPrompt({
  brief,
  copyData,
  aspect = 'square',
  hasProductImage = false,
  productImageCount = 0,
  referenceUrl = '',
  styleGuide = null,
  creativeDirection = '',
}) {
  const layoutLabel = aspect === 'reel' ? 'vertical 9:16 social media visual' : 'square 1:1 editorial social media visual';
  const category = copyData?.campaignCategory || detectCampaignCategory(brief);
  const isGreeting = category === 'greeting';
  const cleanHeadline = String(copyData?.headline || sanitizeUserBrief(brief) || '').trim();
  const highlights = (!isGreeting && Array.isArray(copyData?.badges) ? copyData.badges : [])
    .slice(0, 4)
    .map((b) => `${b.title} (${b.sub})`)
    .join(', ');
  const realPhotoCount = productImageCount || (hasProductImage ? 1 : 0);
  const styleBlock = styleGuide
    ? [
        `REFERENCE STYLE EXTRACTED FROM ${styleGuide.referenceUrl || referenceUrl}:`,
        `- Layout: ${styleGuide.layout}`,
        `- Color Harmony: ${(styleGuide.colorPalette || []).join(', ')}`,
        `- Lighting: ${styleGuide.lighting}`,
        `- Typography & Mood: ${styleGuide.typography} | ${styleGuide.mood}`,
      ].join('\n')
    : (referenceUrl ? `MATCH REFERENCE LINK AESTHETIC & LAYOUT MOOD: ${referenceUrl}` : '');

  return [
    `Create a high-end, bespoke agency-grade ${layoutLabel}.`,
    isGreeting
      ? 'CAMPAIGN MOOD: WARM CORPORATE GREETING / HOLIDAY CELEBRATION CARD (NOT A SALES AD).'
      : 'CAMPAIGN MOOD: MODERN COMMERCIAL PROMOTION.',
    `CLEAN SPELLCHECKED HEADLINE TO FEATURE PROMINENTLY: "${cleanHeadline}"`,
    !isGreeting && copyData?.badge ? `OFFER BADGE: "${copyData.badge}"` : '',
    copyData?.subtitle ? `SUBTITLE: "${copyData.subtitle}"` : '',
    !isGreeting && highlights ? `KEY HIGHLIGHTS: ${highlights}` : '',
    creativeDirection ? `USER CREATIVE DIRECTION (FOLLOW STRICTLY): "${String(creativeDirection).trim()}"` : '',
    styleBlock,
    isGreeting
      ? 'STRICT GREETING RULES: Do NOT include "SPECIAL OFFER", "KEY OFFER HIGHLIGHTS", "BEST B2B PRICING", "IMMEDIATE AVAILABILITY", prices, sales ribbons, or heavy-equipment/truck/industrial warehouse clichés. Use warm, elegant festive/celebratory editorial artwork with tasteful golden bokeh, refined ornaments/fireworks/light rays, and clean breathing room.'
      : (realPhotoCount > 0
          ? `CRITICAL REAL-ASSET RULE: ${realPhotoCount} real uploaded product/site photo(s) are attached. Build the composition directly around those exact real photos with realistic studio lighting, depth, and shadows — NEVER invent fake random stock scenes or replace the real equipment.`
          : 'Illustrate realistic, crisp commercial photography / 3D editorial artwork matching the EXACT offer subject (do NOT use generic unrelated icons or a 4-box corporate grid).'),
    'STRICT NO-LOGO RULE: Do NOT draw, invent, or place any company logo, emblem, gear icon, crest, or brand wordmark anywhere on the canvas. Only our application will composite the single official company logo.',
    'STRICT NO-AGENT-NAME RULE: NEVER print any internal studio name, agent name, "AI", or watermark anywhere on the image.',
    'STRICT BLANK BOTTOM MARGIN RULE: Leave the bottom 14% of the canvas completely BLANK as a clean solid dark navy (#040714) margin with ZERO text, ZERO phone numbers, ZERO website URLs, ZERO addresses, ZERO company names, and ZERO footer graphics. Our application composites the single official footer bar in that bottom 14% zone automatically.',
    'Visual quality: Ultra-sharp typography with perfect spelling, balanced composition, generous negative space, zero garbled text.',
  ].filter(Boolean).join('\n');
}

/**
 * Optional Gemini AI Creative Copywriter
 * Always extracts a clean, spellchecked headline from the user brief (stripping "create for me a flyer..." instructions)
 * and respects dynamic Greeting vs. Promo mood detection.
 */
async function generateAICopywriting(rawBrief, customSlogan = '', theme = 'universal', { creativeDirection = '', styleGuide = null } = {}) {
  const fallback = parseMarketingContent(rawBrief, customSlogan);
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || typeof fetch !== 'function') {
    return fallback;
  }

  const isGreeting = fallback.campaignCategory === 'greeting';
  const prompt = [
    'You are an executive creative copywriter for GLOBAL GATE SARL in Kolwezi, Lualaba, DR Congo.',
    `Raw User Request: "${rawBrief}"`,
    `Detected Campaign Category: "${isGreeting ? 'greeting' : 'promo'}"`,
    `Visual Theme: "${theme}"`,
    creativeDirection ? `Creative Direction: "${creativeDirection}"` : '',
    styleGuide?.mood ? `Reference Mood: "${styleGuide.mood}"` : '',
    customSlogan ? `Required Slogan: "${customSlogan}"` : '',
    'CRITICAL HEADLINE RULE: Strip ALL instruction phrases ("create for me a flyer", "make a poster", etc.) and automatically fix ALL spelling typos (e.g. "MERRY CRISTMAS" -> "MERRY CHRISTMAS").',
    isGreeting
      ? 'CRITICAL GREETING RULE: This is a warm corporate greeting/holiday message. Set badge to "" (empty string) and badges to [] (empty array). NEVER include "SPECIAL OFFER", sales pricing, or industrial sales clichés.'
      : 'Match the EXACT offer in the brief (never substitute generic company divisions unless the brief explicitly asks for a company overview).',
    'NEVER mention any internal agent or studio name in the headline, subtitle, or captions.',
    'Return ONLY valid JSON with keys:',
    '- campaignCategory: "greeting" or "promo"',
    isGreeting
      ? '- badge: "" (empty string)'
      : '- badge: 2-3 words uppercase (e.g. "AC & SOLAR CARE", "LIMITED OFFER")',
    '- headline: clean, spellchecked 3-9 words uppercase, NO instruction words ("ME A FLYER"), NO ellipsis (...), under 72 chars',
    '- subtitle: 1 warm/crisp sentence (12-20 words) matching the exact mood',
    '- slogan: 1 memorable tagline (8-14 words)',
    isGreeting
      ? '- badges: [] (empty array — no sales highlight boxes on greetings)'
      : '- badges: array of exactly 4 objects { "icon": "<single emoji>", "title": "<2-3 words>", "sub": "<2-4 words>" } strictly tailored to the brief',
    '- caption: main social media caption',
    '- captions: object with 3 tailored platform captions:',
    '   - facebook: engaging post for Facebook Page with Kolwezi DRC, +243 827 722 222, www.globalgate.sarl, and hashtags',
    '   - instagram: crisp visual post for Instagram with clean spacing and focused hashtags',
    '   - whatsapp: concise direct message for WhatsApp with *bold* formatting and +243 827 722 222'
  ].filter(Boolean).join('\n');

  const models = ['gemini-2.5-flash', 'gemini-2.0-flash'];
  for (const model of models) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 12000);
      const resp = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: controller.signal,
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: { temperature: 0.6, responseMimeType: 'application/json' },
          }),
        }
      );
      clearTimeout(timer);
      if (!resp.ok) continue;
      const json = await resp.json();
      const text = json?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!text) continue;
      const ai = JSON.parse(text);
      const resolvedCategory = (ai.campaignCategory === 'greeting' || isGreeting) ? 'greeting' : 'promo';
      const cleanedAiHeadline = sanitizeUserBrief(String(ai.headline || fallback.headline)).toUpperCase().slice(0, 78) || fallback.headline;
      const mainCaption = String(ai.caption || ai.captions?.facebook || fallback.caption);
      return {
        cleanBrief: fallback.cleanBrief,
        campaignCategory: resolvedCategory,
        badge: resolvedCategory === 'greeting' ? '' : String(ai.badge || fallback.badge).toUpperCase().slice(0, 26),
        headline: cleanedAiHeadline,
        subtitle: String(ai.subtitle || fallback.subtitle),
        slogan: customSlogan ? customSlogan.trim() : String(ai.slogan || fallback.slogan),
        badges: resolvedCategory === 'greeting' ? [] : (Array.isArray(ai.badges) && ai.badges.length === 4 ? ai.badges : fallback.badges),
        caption: mainCaption,
        captions: {
          facebook: String(ai.captions?.facebook || mainCaption || fallback.captions.facebook),
          instagram: String(ai.captions?.instagram || fallback.captions.instagram),
          whatsapp: String(ai.captions?.whatsapp || fallback.captions.whatsapp),
        },
      };
    } catch (_err) {
      // Try next Gemini model
    }
  }
  return fallback;
}

/**
 * Nairobi Studio AI Image Generator (reuses existing process.env.GEMINI_API_KEY via native generateContent
 * with current Nano Banana / Gemini image models — legacy Imagen models removed).
 * Passes up to 6 real uploaded product/site photos + optional reference style image.
 */
async function generateNairobiStudioImage({
  brief,
  copyData,
  aspect = 'square',
  productImage = null,
  productImages = [],
  referenceUrl = '',
  styleGuide = null,
  creativeDirection = '',
}) {
  const apiKey = process.env.GEMINI_API_KEY;
  const rawImages = [];
  if (Array.isArray(productImages) && productImages.length > 0) {
    for (const img of productImages.slice(0, 6)) {
      if (typeof img === 'string' && /^data:image\/(png|jpe?g|webp);base64,/i.test(img.trim())) {
        rawImages.push(img.trim());
      }
    }
  } else if (typeof productImage === 'string' && /^data:image\/(png|jpe?g|webp);base64,/i.test(productImage.trim())) {
    rawImages.push(productImage.trim());
  }

  const visualPrompt = buildNairobiStudioPrompt({
    brief,
    copyData,
    aspect,
    hasProductImage: rawImages.length > 0,
    productImageCount: rawImages.length,
    referenceUrl,
    styleGuide,
    creativeDirection,
  });

  if (apiKey && typeof fetch === 'function') {
    const baseParts = [{ text: visualPrompt }];
    for (const dataUrl of rawImages) {
      const m = dataUrl.match(/^data:(image\/(?:png|jpeg|jpg|webp));base64,([A-Za-z0-9+/=]+)$/i);
      if (m) {
        baseParts.push({ inlineData: { mimeType: m[1].toLowerCase() === 'image/jpg' ? 'image/jpeg' : m[1].toLowerCase(), data: m[2] } });
      }
    }
    if (styleGuide?.styleImageInlineData?.data) {
      baseParts.push({ text: 'STYLE REFERENCE IMAGE (match its visual layout, lighting, and color harmony ONLY — do not copy its brand or text):' });
      baseParts.push({ inlineData: styleGuide.styleImageInlineData });
    }

    for (const model of NAIROBI_IMAGE_MODELS) {
      try {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 40000);
        const resp = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            signal: controller.signal,
            body: JSON.stringify({
              contents: [{ parts: baseParts }],
              generationConfig: { responseModalities: ['TEXT', 'IMAGE'] },
            }),
          }
        );
        clearTimeout(timer);
        if (!resp.ok) continue;
        const json = await resp.json();
        const parts = json?.candidates?.[0]?.content?.parts || [];
        const imgPart = parts.find((p) => p?.inlineData?.data && /^image\//i.test(p.inlineData.mimeType || ''));
        if (imgPart) {
          const mime = imgPart.inlineData.mimeType || 'image/png';
          return {
            flyerBase64: `data:${mime};base64,${imgPart.inlineData.data}`,
            aiImageSource: 'gemini_image',
            aiImageModel: model,
            aiImageNote: `Custom AI flyer generated by Nairobi Studio (${model})${rawImages.length > 0 ? ` using ${rawImages.length} real photo(s)` : ''}${referenceUrl ? ' + reference link style' : ''}.`,
            visualPrompt,
          };
        }
      } catch (_err) {
        // Continue to next Nano Banana / Gemini image model
      }
    }
  }

  // Tailored offer-specific SVG poster fallback (incorporates real uploaded photo if provided; never the static 4-division template)
  const fallbackSvg = generateSvgFlyerBase64(copyData, '', copyData?.badge || 'SPECIAL OFFER', rawImages[0] || productImage, 'universal', false, copyData?.slogan || '');
  return {
    flyerBase64: fallbackSvg,
    aiImageSource: 'tailored_vector_fallback',
    aiImageModel: 'nairobi-vector-fallback',
    aiImageNote: apiKey
      ? 'Gemini / Nano Banana image model was temporarily unavailable; rendered tailored offer poster with Nairobi Studio copy.'
      : 'GEMINI_API_KEY not configured on server; rendered tailored offer poster with Nairobi Studio copy.',
    visualPrompt,
  };
}

/**
 * Agency-Grade Commercial Advertisement Flyer Generator (1080x1080 SVG)
 */
function generateSvgFlyerBase64(copyOrHeadline, details = '', badge = 'SPECIAL OFFER', productImage = null, theme = 'universal', isFullFlyer = false, customSlogan = '') {
  // If user uploaded a full finished flyer directly (ChatGPT / designer):
  if (isFullFlyer && productImage && typeof productImage === 'string' && productImage.startsWith('data:image')) {
    return productImage;
  }

  let headline, subtitle, badgeText, badges, slogan;
  if (typeof copyOrHeadline === 'object' && copyOrHeadline !== null) {
    headline = copyOrHeadline.headline || 'PROMOTIONAL OFFER';
    subtitle = copyOrHeadline.subtitle || copyOrHeadline.details || '';
    badgeText = copyOrHeadline.badge || 'SPECIAL OFFER';
    badges = copyOrHeadline.badges || [];
    slogan = copyOrHeadline.slogan || customSlogan || 'Professional solutions and guaranteed quality across Lualaba.';
    productImage = productImage || copyOrHeadline.productImage;
    if (copyOrHeadline.theme) theme = copyOrHeadline.theme;
    if (copyOrHeadline.isFullFlyer) isFullFlyer = copyOrHeadline.isFullFlyer;
  } else {
    const parsed = parseMarketingContent(copyOrHeadline, customSlogan);
    headline = parsed.headline;
    subtitle = parsed.subtitle;
    badgeText = badge || parsed.badge;
    badges = parsed.badges;
    slogan = parsed.slogan;
  }

  const isSafeRasterDataUrl = (val) => typeof val === 'string' && /^data:image\/(png|jpeg|jpg|webp);base64,[A-Za-z0-9+/=]+$/.test(val.trim());
  const escapeXml = (val) => String(val || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

  if (isFullFlyer && isSafeRasterDataUrl(productImage)) {
    return productImage.trim();
  }

  const safeBadge = escapeXml(String(badgeText || 'SPECIAL OFFER').toUpperCase());
  const safeHeadline = escapeXml(String(headline || 'PREMIUM PROMOTION').toUpperCase());
  const safeSubtitle = escapeXml(String(subtitle || 'Professional quality and guaranteed turnkey solutions.'));
  const safeSlogan = escapeXml(String(slogan || 'Professional solutions and guaranteed quality across Lualaba.'));

  let productSlotSvg = '';
  if (isSafeRasterDataUrl(productImage)) {
    const safeProductImage = productImage.trim();
    productSlotSvg = `
      <!-- Center 3D Showcase Pedestal -->
      <ellipse cx="540" cy="635" rx="390" ry="48" fill="#000000" opacity="0.75" />
      <ellipse cx="540" cy="600" rx="360" ry="42" fill="url(#pedestalGrad)" stroke="#f59e0b" stroke-width="2.5" />
      <ellipse cx="540" cy="595" rx="280" ry="24" fill="#000000" opacity="0.85" filter="url(#dropShadow)" />
      
      <!-- Overhead Spotlight -->
      <ellipse cx="540" cy="560" rx="420" ry="220" fill="url(#overheadSpotlight)" />

      <!-- Product Image Centered on Pedestal with Cast Shadow -->
      <image href="${safeProductImage}" x="180" y="270" width="720" height="340" preserveAspectRatio="xMidYMid meet" filter="url(#dropShadow)" />
    `;
  } else {
    productSlotSvg = `
      <!-- Center 3D Showcase Pedestal with Graphic Centerpiece -->
      <ellipse cx="540" cy="635" rx="390" ry="48" fill="#000000" opacity="0.75" />
      <ellipse cx="540" cy="600" rx="360" ry="42" fill="url(#pedestalGrad)" stroke="#f59e0b" stroke-width="2.5" />
      <ellipse cx="540" cy="560" rx="420" ry="220" fill="url(#overheadSpotlight)" />

      <rect x="360" y="460" width="360" height="130" rx="16" fill="#1e293b" stroke="#f59e0b" stroke-width="2" filter="url(#dropShadow)"/>
      <text x="540" y="520" font-family="'Montserrat', Arial, sans-serif" font-weight="900" font-size="26" fill="#f59e0b" text-anchor="middle">CERTIFIED QUALITY</text>
      <text x="540" y="555" font-family="Arial, sans-serif" font-weight="700" font-size="16" fill="#94a3b8" text-anchor="middle">GLOBAL GATE STANDARDS</text>
    `;
  }

  // 4 Feature Badges
  const badge1 = badges[0] || { icon: '⭐', title: 'Guaranteed Quality', sub: 'Certified standards' };
  const badge2 = badges[1] || { icon: '🤝', title: 'Dedicated Support', sub: 'Expert team' };
  const badge3 = badges[2] || { icon: '💰', title: 'Competitive Pricing', sub: 'Best terms' };
  const badge4 = badges[3] || { icon: '📍', title: 'Immediate Availability', sub: 'In stock in Kolwezi' };

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1080" viewBox="0 0 1080 1080">
    <defs>
      <!-- Twilight Sky Gradient -->
      <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#040711"/>
        <stop offset="35%" stop-color="#0b1324"/>
        <stop offset="70%" stop-color="#111c34"/>
        <stop offset="100%" stop-color="#070b16"/>
      </linearGradient>

      <!-- Polished Pedestal Disc Gradient -->
      <linearGradient id="pedestalGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#222f46"/>
        <stop offset="50%" stop-color="#151f32"/>
        <stop offset="100%" stop-color="#0d1320"/>
      </linearGradient>

      <!-- Gold Accent Gradient -->
      <linearGradient id="goldGrad" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#f59e0b"/>
        <stop offset="100%" stop-color="#fbbf24"/>
      </linearGradient>

      <!-- Overhead Spotlight Radial Gradient -->
      <radialGradient id="overheadSpotlight" cx="50%" cy="30%" r="60%">
        <stop offset="0%" stop-color="rgba(255, 255, 255, 0.16)"/>
        <stop offset="50%" stop-color="rgba(245, 158, 11, 0.08)"/>
        <stop offset="100%" stop-color="rgba(0, 0, 0, 0)"/>
      </radialGradient>

      <!-- Soft Drop Shadow Filter -->
      <filter id="dropShadow" x="-10%" y="-10%" width="120%" height="120%">
        <feDropShadow dx="0" dy="10" stdDeviation="14" flood-color="#000000" flood-opacity="0.65"/>
      </filter>
    </defs>

    <!-- 1. Universal Commercial Studio Canvas -->
    <rect width="1080" height="1080" fill="url(#skyGrad)"/>
    <rect x="0" y="0" width="1080" height="12" fill="url(#goldGrad)"/>

    <!-- Subtle Architectural Studio Grid Lines -->
    <line x1="120" y1="80" x2="120" y2="700" stroke="rgba(56, 189, 248, 0.05)" stroke-width="1"/>
    <line x1="280" y1="80" x2="280" y2="700" stroke="rgba(56, 189, 248, 0.05)" stroke-width="1"/>
    <line x1="800" y1="80" x2="800" y2="700" stroke="rgba(56, 189, 248, 0.05)" stroke-width="1"/>
    <line x1="960" y1="80" x2="960" y2="700" stroke="rgba(56, 189, 248, 0.05)" stroke-width="1"/>

    <!-- Atmospheric Ambient Glows -->
    <circle cx="180" cy="220" r="180" fill="#f59e0b" opacity="0.08"/>
    <circle cx="900" cy="240" r="200" fill="#38bdf8" opacity="0.07"/>

    <!-- Studio Floor Horizon -->
    <rect x="0" y="560" width="1080" height="160" fill="rgba(15, 23, 42, 0.75)"/>

    <!-- 3. Top Header: Brand & Badge -->
    <g transform="translate(80, 42)">
      <rect x="0" y="0" width="54" height="54" rx="12" fill="#1e293b" stroke="#f59e0b" stroke-width="2"/>
      <text x="27" y="36" font-family="'Montserrat', 'Arial Black', sans-serif" font-weight="900" font-size="24" fill="#f59e0b" text-anchor="middle">GG</text>
      <text x="70" y="26" font-family="'Montserrat', Arial, sans-serif" font-weight="900" font-size="26" fill="#ffffff" letter-spacing="2">GLOBAL GATE</text>
      <text x="70" y="46" font-family="Arial, sans-serif" font-weight="700" font-size="12" fill="#94a3b8" letter-spacing="4">GENERAL SERVICES</text>
    </g>

    <!-- Badge Pill Top Right -->
    <g transform="translate(720, 44)">
      <rect x="0" y="0" width="280" height="50" rx="25" fill="#ef4444" filter="url(#dropShadow)"/>
      <text x="140" y="32" font-family="'Montserrat', Arial, sans-serif" font-weight="900" font-size="18" fill="#ffffff" text-anchor="middle" letter-spacing="2">${safeBadge}</text>
    </g>

    <!-- 4. Dynamic Headline & Subtitle Ribbon (Angled Slate Glass Bar) -->
    <g transform="translate(80, 125)">
      <rect x="0" y="0" width="920" height="85" rx="16" fill="rgba(15, 23, 42, 0.88)" stroke="#334155" stroke-width="1.5" filter="url(#dropShadow)"/>
      <rect x="16" y="12" width="8" height="60" fill="url(#goldGrad)" rx="3"/>
      <text x="40" y="40" font-family="'Montserrat', 'Arial Black', sans-serif" font-weight="900" font-size="32" fill="#ffffff" letter-spacing="1">${safeHeadline.substring(0, 42)}</text>
      <text x="40" y="70" font-family="Arial, sans-serif" font-weight="500" font-size="18" fill="#94a3b8">${safeSubtitle.substring(0, 78)}</text>
    </g>

    <!-- 5. Center 3D Showcase Slot (Pedestal + Product Photo) -->
    ${productSlotSvg}

    <!-- 6. Callout Slogan Banner (Dynamic) -->
    <text x="540" y="695" font-family="'Montserrat', Arial, sans-serif" font-weight="800" font-size="21" fill="#f8fafc" text-anchor="middle">${safeSlogan}</text>

    <!-- 7. 4 Value Badges (Dynamic Agency Grid) -->
    <g transform="translate(80, 720)">
      <!-- Badge 1 -->
      <rect x="0" y="0" width="215" height="105" rx="14" fill="#131c2e" stroke="#25334d" stroke-width="1.5"/>
      <text x="107" y="34" font-size="18" text-anchor="middle">${badge1.icon || '⭐'}</text>
      <text x="107" y="65" font-family="'Montserrat', Arial, sans-serif" font-weight="800" font-size="14" fill="#ffffff" text-anchor="middle">${badge1.title}</text>
      <text x="107" y="86" font-family="Arial, sans-serif" font-weight="500" font-size="11" fill="#94a3b8" text-anchor="middle">${badge1.sub}</text>

      <!-- Badge 2 -->
      <rect x="235" y="0" width="215" height="105" rx="14" fill="#131c2e" stroke="#25334d" stroke-width="1.5"/>
      <text x="342" y="34" font-size="18" text-anchor="middle">${badge2.icon || '🛡️'}</text>
      <text x="342" y="65" font-family="'Montserrat', Arial, sans-serif" font-weight="800" font-size="14" fill="#ffffff" text-anchor="middle">${badge2.title}</text>
      <text x="342" y="86" font-family="Arial, sans-serif" font-weight="500" font-size="11" fill="#94a3b8" text-anchor="middle">${badge2.sub}</text>

      <!-- Badge 3 -->
      <rect x="470" y="0" width="215" height="105" rx="14" fill="#131c2e" stroke="#25334d" stroke-width="1.5"/>
      <text x="577" y="34" font-size="18" text-anchor="middle">${badge3.icon || '📦'}</text>
      <text x="577" y="65" font-family="'Montserrat', Arial, sans-serif" font-weight="800" font-size="14" fill="#ffffff" text-anchor="middle">${badge3.title}</text>
      <text x="577" y="86" font-family="Arial, sans-serif" font-weight="500" font-size="11" fill="#94a3b8" text-anchor="middle">${badge3.sub}</text>

      <!-- Badge 4 -->
      <rect x="705" y="0" width="215" height="105" rx="14" fill="#131c2e" stroke="#25334d" stroke-width="1.5"/>
      <text x="812" y="34" font-size="18" text-anchor="middle">${badge4.icon || '🚀'}</text>
      <text x="812" y="65" font-family="'Montserrat', Arial, sans-serif" font-weight="800" font-size="14" fill="#ffffff" text-anchor="middle">${badge4.title}</text>
      <text x="812" y="86" font-family="Arial, sans-serif" font-weight="500" font-size="11" fill="#94a3b8" text-anchor="middle">${badge4.sub}</text>
    </g>

    <!-- 8. Bottom Commercial Action Bar -->
    <g transform="translate(80, 845)">
      <!-- Order Now Button -->
      <rect x="0" y="0" width="275" height="74" rx="18" fill="url(#goldGrad)" filter="url(#dropShadow)"/>
      <text x="137" y="46" font-family="'Montserrat', 'Arial Black', sans-serif" font-weight="900" font-size="24" fill="#0f172a" text-anchor="middle" letter-spacing="1">ORDER NOW!</text>

      <!-- WhatsApp Button -->
      <rect x="295" y="0" width="375" height="74" rx="18" fill="#10b981" filter="url(#dropShadow)"/>
      <text x="482" y="46" font-family="'Montserrat', Arial, sans-serif" font-weight="800" font-size="22" fill="#ffffff" text-anchor="middle">💬 0827722222</text>

      <!-- Location Badge -->
      <rect x="690" y="0" width="230" height="74" rx="18" fill="#1e293b" stroke="#334155" stroke-width="1.5"/>
      <text x="805" y="34" font-family="Arial, sans-serif" font-weight="bold" font-size="13" fill="#f59e0b" text-anchor="middle">📍 LOCATION</text>
      <text x="805" y="56" font-family="'Montserrat', Arial, sans-serif" font-weight="800" font-size="15" fill="#ffffff" text-anchor="middle">KOLWEZI - DRC</text>
    </g>

    <!-- Corporate Footer Note -->
    <text x="540" y="965" font-family="Arial, sans-serif" font-weight="500" font-size="16" fill="#64748b" text-anchor="middle">Global Gate SARL • Kolwezi, Lualaba Province, DR Congo</text>
  </svg>`;

  return `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`;
}


/**
 * Access Control Middleware for Marketing
 * GG has master bypass. Other users must have marketing: true in GrantAccess.
 */
async function verifyMarketingAccess(req, res, next) {
  try {
    const uid = req.user?._id ? String(req.user._id) : '';
    const uName = String(req.user?.employeeName || '').trim();
    const uRole = String(req.user?.role || '').trim().toUpperCase();

    // Master account bypass (GG / CEO / Admin)
    if (uName.toUpperCase() === 'GG' || uRole === 'CEO' || uRole === 'ADMIN') {
      return next();
    }

    if (!uid && !uName) {
      return res.status(401).json({ success: false, error: 'Authentication required' });
    }

    const grant = await GrantAccess.findOne({
      $or: [
        ...(uid ? [{ userID: uid }] : []),
        ...(uName ? [{ employeeName: uName }] : [])
      ]
    }).lean();

    if (!grant) {
      return res.status(403).json({ success: false, error: 'Forbidden: Marketing access not granted' });
    }

    const hasMarketingFlag = Boolean(grant.marketing);
    const hasMarketingModule = Array.isArray(grant.modules) && grant.modules.some(
      m => String(m.moduleName).toLowerCase() === 'marketing' && (m.access?.readM || m.access?.createM)
    );

    if (hasMarketingFlag || hasMarketingModule) {
      return next();
    }

    return res.status(403).json({ success: false, error: 'Forbidden: Marketing access not granted' });
  } catch (err) {
    console.error('Marketing access check error:', err);
    return res.status(500).json({ success: false, error: 'Error verifying marketing permissions' });
  }
}

/**
 * GET /status - Health & connectivity check
 */
router.get('/status', (req, res) => {
  const localAgentExists = fs.existsSync(AGENT_SCRIPT);
  res.json({
    status: 'ok',
    module: 'Marketing',
    localAgentExists,
    facebookConfigured: Boolean(FB_PAGE_ACCESS_TOKEN || localAgentExists)
  });
});

/**
 * GET /integrations - Per-tenant social, WhatsApp & SMTP connection status (never returns raw tokens)
 */
router.get('/integrations', verifyMarketingAccess, async (req, res) => {
  try {
    const tid = normalizeTenantId(req.tenantId || DEFAULT_TENANT_ID);
    const resolved = await resolveTenantIntegrations(tid);
    const summary = toPublicIntegrationSummary(resolved);
    return res.json({
      success: true,
      data: summary,
      integrations: summary,
      metaOAuthConfigured: Boolean(process.env.META_APP_ID && process.env.META_APP_SECRET),
    });
  } catch (err) {
    console.error('[Marketing] Load integrations error:', err.message);
    return res.status(500).json({ success: false, error: 'Failed to load integrations.' });
  }
});

/**
 * PUT /integrations/manual - Option B: Manual Entry for Facebook Page, Instagram Business, WhatsApp & SMTP
 * All tokens/passwords are encrypted at rest with AES-256-GCM.
 */
router.put('/integrations/manual', verifyMarketingAccess, async (req, res) => {
  try {
    const tid = normalizeTenantId(req.tenantId || DEFAULT_TENANT_ID);
    const body = req.body || {};
    const existing = await SocialIntegration.findOne({ tenantId: tid });
    const update = { updatedBy: req.user?.employeeName || req.user?.userName || 'admin' };

    if (body.disconnect) {
      const ch = String(body.disconnect).trim().toLowerCase();
      if (ch === 'facebook') {
        update.facebook = { connected: false, pageId: '', pageName: '', accessTokenEncrypted: '', connectedAt: null };
      } else if (ch === 'instagram') {
        update.instagram = { connected: false, igUserId: '', username: '', accessTokenEncrypted: '', connectedAt: null };
      } else if (ch === 'whatsapp') {
        update.whatsapp = { connected: false, senderPhone: '', sessionKey: tid, mode: 'wa_me_fallback', connectedAt: null };
      } else if (ch === 'smtp') {
        update.smtpConfig = { enabled: false, host: '', port: 587, secure: false, user: '', passEncrypted: '', fromName: '', fromEmail: '', replyToEmail: '' };
      }
    }

    if (body.facebook && typeof body.facebook === 'object') {
      const pageId = String(body.facebook.pageId || '').trim();
      const pageName = String(body.facebook.pageName || '').trim();
      const rawToken = String(body.facebook.accessToken || '').trim();
      const accessTokenEncrypted = rawToken
        ? encryptSecret(rawToken)
        : (existing?.facebook?.accessTokenEncrypted || '');
      update.facebook = {
        connected: Boolean(pageId && accessTokenEncrypted),
        pageId,
        pageName: pageName || existing?.facebook?.pageName || pageId,
        accessTokenEncrypted,
        connectedAt: pageId && accessTokenEncrypted ? new Date() : null,
      };
    }

    if (body.instagram && typeof body.instagram === 'object') {
      const igUserId = String(body.instagram.igUserId || '').trim();
      const username = String(body.instagram.username || '').trim().replace(/^@/, '');
      const rawToken = String(body.instagram.accessToken || body.facebook?.accessToken || '').trim();
      const accessTokenEncrypted = rawToken
        ? encryptSecret(rawToken)
        : (existing?.instagram?.accessTokenEncrypted || update.facebook?.accessTokenEncrypted || '');
      update.instagram = {
        connected: Boolean(igUserId && accessTokenEncrypted),
        igUserId,
        username: username || existing?.instagram?.username || igUserId,
        accessTokenEncrypted,
        connectedAt: igUserId && accessTokenEncrypted ? new Date() : null,
      };
    }

    if (body.whatsapp && typeof body.whatsapp === 'object') {
      const senderPhone = String(body.whatsapp.senderPhone || '').trim();
      update.whatsapp = {
        connected: Boolean(senderPhone),
        senderPhone,
        sessionKey: existing?.whatsapp?.sessionKey || tid,
        mode: tid === DEFAULT_TENANT_ID ? (existing?.whatsapp?.mode || 'cloud_baileys') : 'wa_me_fallback',
        connectedAt: senderPhone ? new Date() : null,
      };
    }

    if (body.smtpConfig && typeof body.smtpConfig === 'object') {
      const s = body.smtpConfig;
      const rawPass = String(s.pass || '').trim();
      const passEncrypted = rawPass ? encryptSecret(rawPass) : (existing?.smtpConfig?.passEncrypted || '');
      update.smtpConfig = {
        enabled: Boolean(s.enabled && s.host && s.user && passEncrypted),
        host: String(s.host || '').trim(),
        port: Number(s.port || 587),
        secure: Boolean(s.secure),
        user: String(s.user || '').trim(),
        passEncrypted,
        fromName: String(s.fromName || '').trim(),
        fromEmail: String(s.fromEmail || '').trim(),
        replyToEmail: String(s.replyToEmail || '').trim(),
      };
    }

    const saved = await SocialIntegration.findOneAndUpdate(
      { tenantId: tid },
      { $set: { ...update, tenantId: tid } },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    ).lean();

    const resolved = await resolveTenantIntegrations(tid, saved);
    const summary = toPublicIntegrationSummary(resolved);
    return res.json({
      success: true,
      data: summary,
      integrations: summary,
      message: 'Integration settings saved securely.',
    });
  } catch (err) {
    console.error('[Marketing] Save manual integrations error:', err.message);
    return res.status(500).json({ success: false, error: 'Failed to save integration settings.' });
  }
});

/**
 * GET /oauth/meta/start - Option A: Standard Meta OAuth flow to connect Facebook Page + Instagram Business
 */
router.get('/oauth/meta/start', verifyMarketingAccess, (req, res) => {
  const appId = process.env.META_APP_ID || '';
  const redirectUri = process.env.META_OAUTH_REDIRECT_URI || 'https://api.globalgate.sarl/api/marketing/oauth/meta/callback';
  if (!appId || !process.env.META_APP_SECRET) {
    return res.json({
      success: false,
      configured: false,
      message: 'Meta OAuth App credentials (META_APP_ID / META_APP_SECRET) are not configured on this server yet. Please use Option B (Manual Entry) to paste your Page ID and Access Token.',
    });
  }
  const tid = normalizeTenantId(req.tenantId || DEFAULT_TENANT_ID);
  const state = signOAuthState({ tenantId: tid, userId: String(req.user?.userId || req.user?.id || '') });
  const scopes = ['pages_show_list', 'pages_read_engagement', 'pages_manage_posts', 'instagram_basic', 'instagram_content_publish'].join(',');
  const authUrl = `https://www.facebook.com/v21.0/dialog/oauth?client_id=${encodeURIComponent(appId)}&redirect_uri=${encodeURIComponent(redirectUri)}&state=${encodeURIComponent(state)}&scope=${encodeURIComponent(scopes)}`;
  return res.json({ success: true, configured: true, authUrl });
});

/**
 * GET /oauth/meta/callback - Exchanges Meta OAuth code for Page + Instagram Business tokens (encrypted at rest)
 */
router.get('/oauth/meta/callback', async (req, res) => {
  try {
    const { code, state, error: oauthErr } = req.query || {};
    if (oauthErr) {
      return res.status(400).send(`Meta OAuth canceled or failed: ${String(oauthErr)}`);
    }
    const verified = verifyOAuthState(state);
    if (!verified || !verified.tenantId) {
      return res.status(400).send('Invalid or expired OAuth state parameter.');
    }
    const appId = process.env.META_APP_ID || '';
    const appSecret = process.env.META_APP_SECRET || '';
    const redirectUri = process.env.META_OAUTH_REDIRECT_URI || 'https://api.globalgate.sarl/api/marketing/oauth/meta/callback';
    if (!appId || !appSecret || !code) {
      return res.status(400).send('Meta OAuth is not configured or missing authorization code.');
    }

    const tokenRes = await axios.get('https://graph.facebook.com/v21.0/oauth/access_token', {
      params: { client_id: appId, client_secret: appSecret, redirect_uri: redirectUri, code },
      timeout: 20000,
    });
    const userToken = tokenRes.data?.access_token;
    if (!userToken) return res.status(400).send('Failed to obtain Meta access token.');

    const pagesRes = await axios.get('https://graph.facebook.com/v21.0/me/accounts', {
      params: { fields: 'id,name,access_token,instagram_business_account{id,username}', access_token: userToken },
      timeout: 20000,
    });
    const firstPage = Array.isArray(pagesRes.data?.data) ? pagesRes.data.data[0] : null;
    if (!firstPage || !firstPage.access_token) {
      return res.status(400).send('No managed Facebook Pages found on this Meta account.');
    }

    const tid = normalizeTenantId(verified.tenantId);
    const encPageToken = encryptSecret(firstPage.access_token);
    const igBiz = firstPage.instagram_business_account || null;

    const update = {
      tenantId: tid,
      facebook: {
        connected: true,
        pageId: String(firstPage.id),
        pageName: String(firstPage.name || firstPage.id),
        accessTokenEncrypted: encPageToken,
        connectedAt: new Date(),
      },
    };
    if (igBiz && igBiz.id) {
      update.instagram = {
        connected: true,
        igUserId: String(igBiz.id),
        username: String(igBiz.username || igBiz.id).replace(/^@/, ''),
        accessTokenEncrypted: encPageToken,
        connectedAt: new Date(),
      };
    }

    await SocialIntegration.findOneAndUpdate(
      { tenantId: tid },
      { $set: update },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    return res.send(
      `<html><body style="font-family:sans-serif;text-align:center;padding:40px;"><h2>Connected ${firstPage.name || 'Facebook Page'}!</h2><p>You can close this window and return to Marketing.</p><script>if(window.opener){window.opener.postMessage({type:'META_OAUTH_CONNECTED'},'*');}setTimeout(()=>window.close(),1500);</script></body></html>`
    );
  } catch (err) {
    console.error('[Marketing] Meta OAuth callback error:', err.response?.data || err.message);
    return res.status(500).send('Meta OAuth connection failed. Please try Manual Entry.');
  }
});

/**
 * GET /recipients - Saved WhatsApp recipient customer IDs (selection list)
 */
router.get('/recipients', verifyMarketingAccess, async (req, res) => {
  try {
    const doc = await MarketingRecipient.findOne({ key: 'whatsapp' }).lean();
    res.json({ success: true, customerIds: doc?.customerIds || [] });
  } catch (err) {
    console.error('[Marketing] Load recipients error:', err.message);
    res.status(500).json({ success: false, error: 'Failed to load saved recipients.' });
  }
});

/**
 * PUT /recipients - Save (replace) the WhatsApp recipient customer ID list
 */
router.put('/recipients', verifyMarketingAccess, async (req, res) => {
  try {
    const ids = Array.isArray(req.body?.customerIds)
      ? [...new Set(req.body.customerIds.map((x) => String(x)).filter(Boolean))]
      : [];
    const doc = await MarketingRecipient.findOneAndUpdate(
      { key: 'whatsapp' },
      { customerIds: ids, updatedBy: req.body?.userName || req.headers['x-user-name'] || '' },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    ).lean();
    res.json({ success: true, customerIds: doc.customerIds });
  } catch (err) {
    console.error('[Marketing] Save recipients error:', err.message);
    res.status(500).json({ success: false, error: 'Failed to save recipients.' });
  }
});

/**
 * GET /flyer - Get latest generated flyer image
 */
router.get('/flyer', (req, res) => {
  if (latestFlyerBuffer) {
    const isSvg = latestFlyerBuffer.toString('utf8', 0, 100).includes('<svg');
    res.setHeader('Content-Type', isSvg ? 'image/svg+xml' : (latestFlyerMime || 'image/png'));
    return res.end(latestFlyerBuffer);
  }
  if (fs.existsSync(AGENT_FLYER)) {
    res.setHeader('Content-Type', 'image/png');
    return fs.createReadStream(AGENT_FLYER).pipe(res);
  }
  res.status(404).json({ success: false, error: 'No flyer generated yet.' });
});

/**
 * POST /publish - Generate flyer and publish to Facebook and/or WhatsApp
 */
router.post('/publish', verifyMarketingAccess, async (req, res) => {
  const {
    brief,
    whatsappNumber,
    platforms = {},
    productImage = null,
    productImages = [],
    flyerImage = null,
    previewOnly = false,
    theme = 'universal',
    isFullFlyer = false,
    customSlogan = '',
    designMode = 'studio',
    aspect = 'square',
    referenceUrl = '',
    creativeDirection = '',
    hasVideoClips = false,
    captions: clientCaptions = null,
  } = req.body;

  const isNairobiAiMode = designMode === 'nairobi_ai' && !isFullFlyer;

  if (!brief || !String(brief).trim()) {
    return res.status(400).json({ success: false, error: 'Promotional brief is required.' });
  }

  const postToFacebook = platforms.facebook !== false;
  const sendWhatsApp = Boolean(platforms.whatsapp && whatsappNumber);
  const sendWhatsAppStatus = Boolean(platforms.whatsappStatus);
  const postToInstagram = Boolean(platforms.instagram);

  const cloudWa = cloudWhatsAppService.getCloudWhatsAppStatus();

  // If Cloud WhatsApp is not ready AND not in Nairobi AI Design mode, check if local agent daemon is listening on port 5055
  if (!cloudWa.isReady && !isNairobiAiMode) {
    try {
      const httpRes = await fetch('http://127.0.0.1:5055/publish', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          brief,
          whatsappNumber,
          postToFacebook,
          sendWhatsApp,
          sendWhatsAppStatus,
          postToInstagram,
          productImage,
          theme,
          isFullFlyer,
          previewOnly,
          customSlogan
        }),
        signal: AbortSignal.timeout(60000)
      });
      if (httpRes.ok) {
        const data = await httpRes.json();
        return res.json(data);
      }
    } catch (_) {
      // Daemon not running, continue to local script invocation or direct dispatch
    }

    // Strategy 2: Execute local agent.js script via Node child_process
    if (fs.existsSync(AGENT_SCRIPT)) {
      console.log('[Marketing] Executing local agent script at:', AGENT_SCRIPT);

    // Clear previous flyer before generating new one so stale flyers are never returned
    if (fs.existsSync(AGENT_FLYER)) {
      try {
        fs.unlinkSync(AGENT_FLYER);
      } catch (_) {}
    }

    let tempProductImagePath = null;
    if (productImage && typeof productImage === 'string' && /^data:image\/(png|jpeg|jpg|webp);base64,/.test(productImage)) {
      try {
        const base64Data = productImage.replace(/^data:image\/\w+;base64,/, '');
        tempProductImagePath = path.join(AGENT_DIR, `temp_product_${crypto.randomUUID()}.png`);
        fs.writeFileSync(tempProductImagePath, Buffer.from(base64Data, 'base64'));
      } catch (e) {
        console.warn('[Marketing] Could not write temp product image:', e.message);
      }
    }

    const rawBrief = sanitizeUserBrief(brief) || String(brief || '');
    const cleanBriefForAgent = rawBrief.replace(/^-+/, '').trim() || 'Promotion';
    const safeWa = String(whatsappNumber || '').replace(/[^0-9+,\s]/g, '');
    const args = [
      AGENT_SCRIPT,
      cleanBriefForAgent,
      `--wa=${safeWa}`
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

    if (theme && /^[\w-]{1,40}$/.test(String(theme))) {
      args.push(`--theme=${String(theme)}`);
    }

    if (isFullFlyer) {
      args.push('--full-flyer');
    }

    if (customSlogan && String(customSlogan).trim()) {
      args.push(`--custom-slogan=${String(customSlogan).trim().replace(/^-+/, '')}`);
    }

    return execFile('node', args, { cwd: AGENT_DIR, timeout: 120000 }, (error, stdout, stderr) => {
      if (tempProductImagePath && fs.existsSync(tempProductImagePath)) {
        try { fs.unlinkSync(tempProductImagePath); } catch (_) {}
      }
      if (error) {
        console.error('[Marketing] Agent execution error:', error, stderr);
      }

      let flyerBase64 = null;
      if (fs.existsSync(AGENT_FLYER)) {
        try {
          const buf = fs.readFileSync(AGENT_FLYER);
          latestFlyerBuffer = buf;
          flyerBase64 = `data:image/png;base64,${buf.toString('base64')}`;
        } catch (e) {
          console.warn('[Marketing] Failed to read flyer base64:', e.message);
        }
      }

      // Parse Facebook Post ID from stdout if available
      let fbPostId = null;
      const fbMatch = stdout.match(/Main Timeline Feed Post Created:\s*([^\s\n\r]+)/i) || stdout.match(/Live Feed Post Published ID:\s*([^\s\n\r]+)/i) || stdout.match(/Facebook post published! Post ID:\s*([^\s\n\r]+)/i) || stdout.match(/Post ID:\s*([^\s\n\r]+)/i);
      if (fbMatch) {
        fbPostId = fbMatch[1];
      }

      let igPostId = null;
      const igMatch = stdout.match(/Instagram post published! Post ID:\s*([^\s\n\r]+)/i) || stdout.match(/"instagram":\s*\{\s*"success":\s*true,\s*"postId":\s*"([^"]+)"/i);
      if (igMatch) {
        igPostId = igMatch[1];
      }

      const fbSuccess = Boolean(fbPostId) || stdout.includes('[SUCCESS] Facebook post published');
      const waSuccess = stdout.includes('[SUCCESS] Flyer & caption delivered to WhatsApp');
      const waStatusSuccess = stdout.includes('[SUCCESS] Flyer & caption published to WhatsApp Status');
      const igSuccess = Boolean(igPostId) || stdout.includes('[SUCCESS] Instagram post published');

      let igError = null;
      if (!igSuccess && postToInstagram && !previewOnly) {
        const igErrMatch = stdout.match(/Instagram posting failed:\s*([^\n\r]+)/i) || stdout.match(/Instagram Permission Missing:\s*([^\n\r]+)/i);
        igError = igErrMatch ? igErrMatch[1] : 'Instagram publication failed or requires permissions';
      }

      const headlineMatch = stdout.match(/"headline":\s*"([^"]+)"/i);
      const parsedHeadline = headlineMatch ? headlineMatch[1] : null;

      return res.json({
        success: !error || Boolean(flyerBase64) || fbSuccess || waSuccess || igSuccess,
        previewOnly: Boolean(previewOnly),
        brief,
        headline: parsedHeadline,
        flyerBase64,
        facebook: {
          success: fbSuccess,
          postId: fbPostId,
          postUrl: fbPostId ? `https://www.facebook.com/${fbPostId}` : null,
          error: !fbSuccess && postToFacebook && !previewOnly ? 'Facebook photo dispatch did not return post ID' : null
        },
        whatsapp: {
          success: waSuccess || waStatusSuccess,
          target: whatsappNumber,
          statusStory: waStatusSuccess,
          message: (waSuccess && waStatusSuccess)
            ? 'WhatsApp Delivered to Contact & Status Story'
            : (waStatusSuccess ? 'WhatsApp Published to Status Story' : (waSuccess ? 'WhatsApp Delivered Successfully' : null)),
          error: (!waSuccess && !waStatusSuccess && (sendWhatsApp || sendWhatsAppStatus) && !previewOnly)
            ? 'WhatsApp dispatch did not confirm delivery'
            : null
        },
        instagram: {
          success: igSuccess,
          postId: igPostId,
          postUrl: igPostId ? `https://www.instagram.com/p/${igPostId}` : null,
          error: igError
        },
        output: stdout
      });
    });
  }
}

  // Strategy 3: Cloud / Remote environment (24/7 Cloud WhatsApp Master on Railway + Nairobi Studio AI Design)
  console.log(`[Marketing] Running via Cloud Platform engine (designMode=${isNairobiAiMode ? 'nairobi_ai' : 'studio'}, hasVideo=${Boolean(hasVideoClips)})...`);
  try {
    const styleGuide = isNairobiAiMode && previewOnly && referenceUrl
      ? await extractReferenceStyleFromUrl(referenceUrl, creativeDirection)
      : null;
    const copyData = await generateAICopywriting(brief, customSlogan, theme, { creativeDirection, styleGuide });
    let flyerBase64 = null;
    let aiImageMeta = null;

    if (isNairobiAiMode && previewOnly) {
      aiImageMeta = await generateNairobiStudioImage({
        brief,
        copyData,
        aspect: hasVideoClips ? 'reel' : aspect,
        productImage,
        productImages,
        referenceUrl,
        styleGuide,
        creativeDirection,
      });
      flyerBase64 = aiImageMeta.flyerBase64;
    } else if (isNairobiAiMode && flyerImage && typeof flyerImage === 'string' && /^data:image\//i.test(flyerImage)) {
      flyerBase64 = flyerImage;
    } else {
      flyerBase64 = generateSvgFlyerBase64(copyData, '', copyData.badge, (Array.isArray(productImages) && productImages[0]) || productImage, theme, isFullFlyer, customSlogan);
    }

    const caption = copyData.caption;
    const resolvedCaptions = {
      facebook: String(clientCaptions?.facebook || copyData.captions?.facebook || caption),
      instagram: String(clientCaptions?.instagram || copyData.captions?.instagram || caption),
      whatsapp: String(clientCaptions?.whatsapp || copyData.captions?.whatsapp || caption),
    };

    const dataUrlMatch = typeof flyerBase64 === 'string'
      ? flyerBase64.match(/^data:(image\/[a-zA-Z0-9+.-]+);base64,(.+)$/)
      : null;
    if (dataUrlMatch) {
      latestFlyerMime = dataUrlMatch[1];
      latestFlyerBuffer = Buffer.from(dataUrlMatch[2], 'base64');
    } else {
      latestFlyerMime = 'image/svg+xml';
      latestFlyerBuffer = Buffer.from(flyerBase64.replace(/^data:image\/svg\+xml;base64,/, ''), 'base64');
    }

    // IF PREVIEW ONLY: DO NOT DISPATCH TO SOCIAL MEDIA PLATFORMS (Strict Two-Stage CEO Approval Gate)
    if (previewOnly) {
      const publicStyleGuide = styleGuide
        ? {
            referenceUrl: styleGuide.referenceUrl,
            referenceTitle: styleGuide.referenceTitle,
            colorPalette: styleGuide.colorPalette,
            layout: styleGuide.layout,
            lighting: styleGuide.lighting,
            typography: styleGuide.typography,
            mood: styleGuide.mood,
            hasReferenceVisual: styleGuide.hasReferenceVisual,
          }
        : null;
      return res.json({
        success: true,
        previewOnly: true,
        designMode: isNairobiAiMode ? 'nairobi_ai' : 'studio',
        actorAgentId: isNairobiAiMode ? 'nairobi-marketing' : null,
        videoReelMode: Boolean(hasVideoClips),
        styleGuide: publicStyleGuide,
        aiImageSource: aiImageMeta?.aiImageSource || null,
        aiImageModel: aiImageMeta?.aiImageModel || null,
        aiImageNote: aiImageMeta?.aiImageNote || null,
        brief,
        headline: copyData.headline,
        copy: {
          badge: copyData.badge,
          headline: copyData.headline,
          details: copyData.subtitle,
          slogan: copyData.slogan,
          badges: copyData.badges,
          caption: copyData.caption,
          captions: resolvedCaptions,
        },
        flyerBase64,
        facebook: { success: false, postId: null, postUrl: null, error: null },
        whatsapp: { success: false, error: null },
        instagram: { success: false, postId: null, postUrl: null, error: null }
      });
    }

    // Prepare raster photo buffer (PNG/JPEG) from client rendered flyerImage or productImage
    let photoBuffer = null;
    let photoMime = 'image/png';
    let photoExt = 'png';

    const isRasterDataUrl = (str) => typeof str === 'string' && /^data:image\/(png|jpe?g|webp)/i.test(str);

    if (isRasterDataUrl(flyerImage)) {
      const match = flyerImage.match(/^data:(image\/[a-zA-Z0-9+.-]+);base64,(.+)$/);
      if (match) {
        photoMime = match[1];
        photoExt = photoMime.includes('jpeg') || photoMime.includes('jpg') ? 'jpg' : 'png';
        photoBuffer = Buffer.from(match[2], 'base64');
      }
    } else if (isRasterDataUrl(productImage)) {
      const match = productImage.match(/^data:(image\/[a-zA-Z0-9+.-]+);base64,(.+)$/);
      if (match) {
        photoMime = match[1];
        photoExt = photoMime.includes('jpeg') || photoMime.includes('jpg') ? 'jpg' : 'png';
        photoBuffer = Buffer.from(match[2], 'base64');
      }
    }

    if (photoBuffer) {
      latestFlyerBuffer = photoBuffer;
      latestFlyerMime = photoMime || 'image/png';
    }

    // DISPATCH STAGE: User clicked "Approve & Publish" (Rule 229: strictly per-tenant credentials)
    const tenantId = normalizeTenantId(req.tenantId || DEFAULT_TENANT_ID);
    const tenantInteg = await resolveTenantIntegrations(tenantId);
    const fbPageId = tenantInteg.facebook.pageId;
    const fbToken = tenantInteg.facebook.accessToken;
    const igAccountId = tenantInteg.instagram.igUserId;
    const igToken = tenantInteg.instagram.accessToken;

    let fbResult = null;
    if (postToFacebook) {
      if (!tenantInteg.facebook.connected || !fbToken || !fbPageId) {
        fbResult = {
          success: false,
          error: 'Facebook Page is not connected for this workspace. Open "Connect Accounts" to link your Page.'
        };
      } else {
        try {
          let photoId = null;

          if (photoBuffer) {
            try {
              const uploadForm = new FormData();
              uploadForm.append('source', photoBuffer, { filename: `flyer.${photoExt}`, contentType: photoMime });
              uploadForm.append('published', 'false');
              uploadForm.append('access_token', fbToken);

              const photoRes = await axios.post(
                `https://graph.facebook.com/v21.0/${fbPageId}/photos`,
                uploadForm,
                { headers: uploadForm.getHeaders(), timeout: 30000 }
              );
              if (photoRes.data && photoRes.data.id) {
                photoId = photoRes.data.id;
              }
            } catch (pErr) {
              console.warn('[Marketing] Photo upload failed, continuing with feed post:', pErr.response?.data?.error?.message || pErr.message);
            }
          }

          // Publish to Page Feed
          const feedPayload = {
            message: resolvedCaptions.facebook,
            access_token: fbToken
          };
          if (photoId) {
            feedPayload.attached_media = JSON.stringify([{ media_fbid: photoId }]);
          }

          const feedRes = await axios.post(
            `https://graph.facebook.com/v21.0/${fbPageId}/feed`,
            feedPayload,
            { timeout: 30000 }
          );

          console.log(`✅ [${tenantId}] Main Timeline Feed Post Created:`, feedRes.data.id);
          fbResult = {
            success: true,
            postId: feedRes.data.id,
            photoId: photoId,
            postUrl: `https://www.facebook.com/${feedRes.data.id}`
          };
        } catch (fbErr) {
          console.error('[Marketing] Facebook publish error:', fbErr.response?.data || fbErr.message);
          fbResult = {
            success: false,
            error: fbErr.response?.data?.error?.message || fbErr.message || 'Facebook publication failed'
          };
        }
      }
    }

    let igResult = null;
    if (postToInstagram) {
      if (!tenantInteg.instagram.connected || !igToken || !igAccountId) {
        igResult = {
          success: false,
          error: 'Instagram Business account is not connected for this workspace. Open "Connect Accounts" to link Instagram.'
        };
      } else {
        try {
          let imageUrl = null;
          const fbLookupId = fbResult?.photoId || fbResult?.postId;
          if (fbLookupId && fbToken) {
            try {
              const photoRes = await fetch(`https://graph.facebook.com/v21.0/${fbLookupId}?fields=images&access_token=${fbToken}`);
              const pData = await photoRes.json();
              imageUrl = pData.images?.[0]?.source;
            } catch (_) {}
          }
          if (!imageUrl) {
            imageUrl = 'https://api.globalgate.sarl/api/marketing/flyer';
          }
          const cRes = await fetch(`https://graph.facebook.com/v21.0/${igAccountId}/media?image_url=${encodeURIComponent(imageUrl)}&caption=${encodeURIComponent(resolvedCaptions.instagram)}&access_token=${igToken}`, { method: 'POST' });
          const cData = await cRes.json();
          if (cData.id) {
            // Wait for Meta's async media container to finish processing before calling media_publish
            let containerError = null;
            for (let attempt = 0; attempt < 10; attempt++) {
              await new Promise((r) => setTimeout(r, 1500));
              try {
                const sRes = await fetch(`https://graph.facebook.com/v21.0/${cData.id}?fields=status_code,status&access_token=${igToken}`);
                const sData = await sRes.json();
                if (sData.status_code === 'FINISHED') break;
                if (sData.status_code === 'ERROR' || sData.status_code === 'EXPIRED') {
                  containerError = sData.status || `Instagram media container ${sData.status_code.toLowerCase()}`;
                  break;
                }
              } catch (_) {}
            }

            if (containerError) {
              igResult = { success: false, error: containerError };
            } else {
              let pRes = await fetch(`https://graph.facebook.com/v21.0/${igAccountId}/media_publish?creation_id=${cData.id}&access_token=${igToken}`, { method: 'POST' });
              let pData = await pRes.json();
              if (!pData.id && /not available|not ready/i.test(pData.error?.message || '')) {
                await new Promise((r) => setTimeout(r, 2000));
                pRes = await fetch(`https://graph.facebook.com/v21.0/${igAccountId}/media_publish?creation_id=${cData.id}&access_token=${igToken}`, { method: 'POST' });
                pData = await pRes.json();
              }
              if (pData.id) {
                igResult = { success: true, postId: pData.id, postUrl: `https://www.instagram.com/p/${pData.id}` };
              } else {
                igResult = { success: false, error: pData.error?.message || 'Instagram publish failed' };
              }
            }
          } else {
            igResult = { success: false, error: cData.error?.message || 'Instagram container creation failed' };
          }
        } catch (igErr) {
          igResult = { success: false, error: igErr.message };
        }
      }
    }

    // Step 3: Dispatch via per-tenant Cloud WhatsApp (only Global Gate SARL uses its live Baileys session; other tenants get wa.me/ fallback)
    let waResult = null;
    if (sendWhatsApp || sendWhatsAppStatus) {
      try {
        const cloudStatus = tenantInteg.isPrimaryGG ? cloudWhatsAppService.getCloudWhatsAppStatus() : { isReady: false };
        if (tenantInteg.isPrimaryGG && cloudStatus.isReady) {
          console.log(`[Marketing] [${tenantId}] Dispatching flyer via Railway Cloud WhatsApp Master...`);
          waResult = await cloudWhatsAppService.dispatchMarketingFlyerCloud({
            imageBuffer: photoBuffer,
            caption: resolvedCaptions.whatsapp,
            recipients: whatsappNumber,
            postToStatus: sendWhatsAppStatus
          });
        } else if (!tenantInteg.isPrimaryGG) {
          const recList = Array.isArray(whatsappNumber) ? whatsappNumber : (whatsappNumber ? [whatsappNumber] : []);
          const waMeLinks = recList
            .map((p) => String(p || '').replace(/[^0-9]/g, ''))
            .filter((p) => p.length >= 8)
            .map((p) => ({ phone: p, url: `https://wa.me/${p}?text=${encodeURIComponent(caption || '')}` }));
          waResult = {
            success: false,
            fallbackMode: 'wa_me',
            waMeLinks,
            error: 'No automated Cloud WhatsApp session is connected for this workspace. Use the wa.me/ links or configure WhatsApp in Connect Accounts.'
          };
        } else {
          waResult = {
            success: false,
            error: `Cloud WhatsApp Master is ${cloudStatus.status || 'DISCONNECTED'}. Please verify connection in Send Invoices via WhatsApp.`
          };
        }
      } catch (waErr) {
        console.error('[Marketing] Cloud WhatsApp dispatch error:', waErr.message);
        waResult = { success: false, error: waErr.message };
      }
    }

    return res.json({
      success: true,
      designMode: isNairobiAiMode ? 'nairobi_ai' : 'studio',
      actorAgentId: isNairobiAiMode ? 'nairobi-marketing' : null,
      brief,
      copy: {
        badge: copyData.badge,
        headline: copyData.headline,
        details: copyData.subtitle || brief,
        slogan: copyData.slogan,
        badges: copyData.badges,
        caption: resolvedCaptions.facebook,
        captions: resolvedCaptions,
      },
      flyerBase64,
      facebook: fbResult || { success: false, error: postToFacebook ? 'Facebook publish failed.' : 'Facebook dispatch not selected.' },
      whatsapp: waResult || {
        success: false,
        error: (sendWhatsApp || sendWhatsAppStatus) ? 'WhatsApp dispatch failed' : 'WhatsApp dispatch not selected.'
      },
      instagram: igResult || {
        success: false,
        error: postToInstagram ? 'Instagram dispatch failed.' : 'Instagram dispatch not selected.'
      }
    });
  } catch (cloudErr) {
    console.error('[Marketing] Remote publish error:', cloudErr);
    return res.status(500).json({ success: false, error: cloudErr.message });
  }
});

module.exports = router;
module.exports.sanitizeUserBrief = sanitizeUserBrief;
module.exports.detectCampaignCategory = detectCampaignCategory;
module.exports.parseMarketingContent = parseMarketingContent;
module.exports.buildNairobiStudioPrompt = buildNairobiStudioPrompt;
module.exports.generateAICopywriting = generateAICopywriting;
module.exports.generateNairobiStudioImage = generateNairobiStudioImage;
module.exports.extractReferenceStyleFromUrl = extractReferenceStyleFromUrl;
module.exports.isSafeExternalReferenceUrl = isSafeExternalReferenceUrl;
module.exports.NAIROBI_IMAGE_MODELS = NAIROBI_IMAGE_MODELS;
