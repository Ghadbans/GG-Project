const crypto = require('crypto');
const mongoose = require('mongoose');
const AgentServiceAccount = require('../model/agentServiceAccountSchema');
const AgentIdempotency = require('../model/agentIdempotencySchema');
const { DEFAULT_TENANT_ID, normalizeTenantId } = require('../utils/tenantContext');

/**
 * Canonical Least-Privilege Agent Service Profiles (Rule 259 / 2027 Phase 1)
 *
 * - zurich-finance ALWAYS receives posViewAllTerminals: true so POS totals never silently return [].
 * - shanghai-supply receives agentDraftPO (Draft-only; cannot mark PO- Approved/Paid).
 * - nairobi-marketing receives agentManageMarketing (read products/offers, draft flyers & social posts;
 *   external publishing to Facebook/Instagram/WhatsApp remains CEO-approved).
 */
const AGENT_DESK_PROFILES = Object.freeze({
  'zayn-chief': Object.freeze({
    displayName: 'Zayn — Chief of Staff',
    posViewAllTerminals: true,
    scopes: Object.freeze({
      agentReadFinance: true,
      agentReadOps: true,
      agentReadSupply: true,
      agentReadHR: true,
      agentDraftPO: true,
      agentLogCollection: true,
      agentAttachFieldEvidence: true,
      agentManageMarketing: true,
    }),
  }),
  'beirut-ops': Object.freeze({
    displayName: 'Beirut Desk — Field Operations',
    posViewAllTerminals: false,
    scopes: Object.freeze({
      agentReadFinance: false,
      agentReadOps: true,
      agentReadSupply: false,
      agentReadHR: false,
      agentDraftPO: false,
      agentLogCollection: false,
      agentAttachFieldEvidence: true,
      agentManageMarketing: false,
    }),
  }),
  'shanghai-supply': Object.freeze({
    displayName: 'Shanghai Desk — Stock & Purchasing',
    posViewAllTerminals: false,
    scopes: Object.freeze({
      agentReadFinance: false,
      agentReadOps: false,
      agentReadSupply: true,
      agentReadHR: false,
      agentDraftPO: true,
      agentLogCollection: false,
      agentAttachFieldEvidence: false,
      agentManageMarketing: false,
    }),
  }),
  'zurich-finance': Object.freeze({
    displayName: 'Zurich Desk — CFO & Accounting',
    posViewAllTerminals: true,
    scopes: Object.freeze({
      agentReadFinance: true,
      agentReadOps: false,
      agentReadSupply: false,
      agentReadHR: false,
      agentDraftPO: false,
      agentLogCollection: true,
      agentAttachFieldEvidence: false,
      agentManageMarketing: false,
    }),
  }),
  'geneva-legal': Object.freeze({
    displayName: 'Geneva Desk — Legal & Commercial',
    posViewAllTerminals: false,
    scopes: Object.freeze({
      agentReadFinance: true,
      agentReadOps: true,
      agentReadSupply: false,
      agentReadHR: false,
      agentDraftPO: false,
      agentLogCollection: true,
      agentAttachFieldEvidence: false,
      agentManageMarketing: false,
    }),
  }),
  'makati-comms': Object.freeze({
    displayName: 'Makati Desk — Executive Comms',
    posViewAllTerminals: false,
    scopes: Object.freeze({
      agentReadFinance: true,
      agentReadOps: true,
      agentReadSupply: false,
      agentReadHR: false,
      agentDraftPO: false,
      agentLogCollection: false,
      agentAttachFieldEvidence: false,
      agentManageMarketing: false,
    }),
  }),
  'tokyo-hr': Object.freeze({
    displayName: 'Tokyo Academy — HR & Training',
    posViewAllTerminals: false,
    scopes: Object.freeze({
      agentReadFinance: false,
      agentReadOps: true,
      agentReadSupply: false,
      agentReadHR: true,
      agentDraftPO: false,
      agentLogCollection: false,
      agentAttachFieldEvidence: false,
      agentManageMarketing: false,
    }),
  }),
  'dubai-projects': Object.freeze({
    displayName: 'Dubai Desk — Architecture & MEP',
    posViewAllTerminals: false,
    scopes: Object.freeze({
      agentReadFinance: false,
      agentReadOps: true,
      agentReadSupply: true,
      agentReadHR: false,
      agentDraftPO: false,
      agentLogCollection: false,
      agentAttachFieldEvidence: false,
      agentManageMarketing: false,
    }),
  }),
  'cairo-security': Object.freeze({
    displayName: 'Cairo Desk — Security & Governance',
    posViewAllTerminals: false,
    scopes: Object.freeze({
      agentReadFinance: true,
      agentReadOps: true,
      agentReadSupply: true,
      agentReadHR: true,
      agentDraftPO: false,
      agentLogCollection: false,
      agentAttachFieldEvidence: false,
      agentManageMarketing: false,
    }),
  }),
  'nairobi-marketing': Object.freeze({
    displayName: 'Nairobi Studio — Social Marketing & Flyers',
    posViewAllTerminals: false,
    scopes: Object.freeze({
      agentReadFinance: false,
      agentReadOps: false,
      agentReadSupply: false,
      agentReadHR: false,
      agentDraftPO: false,
      agentLogCollection: false,
      agentAttachFieldEvidence: false,
      agentManageMarketing: true,
    }),
  }),
});

const VALID_AGENT_IDS = Object.freeze(Object.keys(AGENT_DESK_PROFILES));
const IDEMPOTENCY_TTL_MS = 24 * 60 * 60 * 1000;
const memoryIdempotencyCache = new Map();

function sha256Hex(raw) {
  return crypto.createHash('sha256').update(String(raw || ''), 'utf8').digest('hex');
}

function timingSafeHexEqual(a, b) {
  const sa = String(a || '');
  const sb = String(b || '');
  if (!sa || !sb || sa.length !== sb.length) return false;
  return crypto.timingSafeEqual(Buffer.from(sa, 'utf8'), Buffer.from(sb, 'utf8'));
}

function extractAgentTokenFromRequest(req) {
  const directHeader = req.headers?.['x-agent-token'];
  if (typeof directHeader === 'string' && directHeader.trim()) {
    return directHeader.trim();
  }
  const authHeader = req.headers?.authorization;
  if (typeof authHeader === 'string' && authHeader.toLowerCase().startsWith('bearer ')) {
    const candidate = authHeader.slice(7).trim();
    if (candidate.startsWith('agt_')) {
      return candidate;
    }
  }
  return null;
}

/**
 * Loads configured env-based agent tokens:
 * - AGENT_SERVICE_TOKENS_JSON='{"zurich-finance":"agt_...","nairobi-marketing":"agt_..."}'
 * - Or individual AGENT_TOKEN_ZURICH_FINANCE, AGENT_TOKEN_NAIROBI_MARKETING, etc.
 */
function loadEnvAgentTokenMap(envObj = process.env) {
  const map = new Map();
  if (envObj.AGENT_SERVICE_TOKENS_JSON) {
    try {
      const parsed = JSON.parse(envObj.AGENT_SERVICE_TOKENS_JSON);
      if (parsed && typeof parsed === 'object') {
        for (const [k, v] of Object.entries(parsed)) {
          const aid = String(k || '').trim().toLowerCase();
          const tok = String(v || '').trim();
          if (aid && tok && AGENT_DESK_PROFILES[aid]) {
            map.set(aid, tok);
          }
        }
      }
    } catch (_) {}
  }
  for (const agentId of VALID_AGENT_IDS) {
    const envKey = `AGENT_TOKEN_${agentId.toUpperCase().replace(/[^A-Z0-9]+/g, '_')}`;
    const val = String(envObj[envKey] || '').trim();
    if (val) {
      map.set(agentId, val);
    }
  }
  return map;
}

function buildAgentUserObject(agentId, overrides = {}) {
  const profile = AGENT_DESK_PROFILES[agentId];
  if (!profile) return null;
  const mergedScopes = {
    ...profile.scopes,
    ...(overrides.scopes || {}),
  };
  // Hard invariant: zurich-finance ALWAYS has posViewAllTerminals: true
  const posViewAllTerminals =
    agentId === 'zurich-finance'
      ? true
      : Boolean(
          overrides.posViewAllTerminals !== undefined
            ? overrides.posViewAllTerminals
            : profile.posViewAllTerminals
        );

  return {
    _id: `agent:${agentId}`,
    employeeName: profile.displayName,
    role: 'AGENT_SERVICE',
    tenantId: DEFAULT_TENANT_ID,
    isSuperAdmin: false,
    isAgentServiceAccount: true,
    actorAgentId: agentId,
    agentId,
    agentScopes: mergedScopes,
    posViewAllTerminals,
    subscriptionStatus: 'active',
  };
}

/**
 * Verifies an agent service token against env tokens and MongoDB agentServiceAccount collection
 * using SHA-256 + crypto.timingSafeEqual. Strictly locked to global-gate-sarl.
 */
async function resolveAgentServiceAccount(rawToken, envObj = process.env) {
  const token = String(rawToken || '').trim();
  if (!token) return null;
  const providedHash = sha256Hex(token);

  // 1. Check env-configured tokens (timing-safe hash comparison)
  const envMap = loadEnvAgentTokenMap(envObj);
  for (const [agentId, expectedToken] of envMap.entries()) {
    const expectedHash = sha256Hex(expectedToken);
    if (timingSafeHexEqual(providedHash, expectedHash)) {
      return buildAgentUserObject(agentId);
    }
  }

  // 2. Check MongoDB agentServiceAccount collection (when connected)
  if (mongoose.connection.readyState === 1) {
    const doc = await AgentServiceAccount.findOne({ tokenHash: providedHash, isActive: true })
      .setOptions({ bypassTenant: true })
      .lean();
    if (doc && timingSafeHexEqual(providedHash, doc.tokenHash)) {
      const docTenant = normalizeTenantId(doc.tenantId || DEFAULT_TENANT_ID);
      if (docTenant !== DEFAULT_TENANT_ID) return null;
      const aid = String(doc.agentId || '').trim().toLowerCase();
      if (!AGENT_DESK_PROFILES[aid]) return null;
      AgentServiceAccount.updateOne({ _id: doc._id }, { $set: { lastUsedAt: new Date() } })
        .setOptions({ bypassTenant: true })
        .catch(() => {});
      return buildAgentUserObject(aid, {
        scopes: doc.scopes,
        posViewAllTerminals: doc.posViewAllTerminals,
      });
    }
  }

  return null;
}

/**
 * Checks whether the request carries an agent service token.
 * Returns:
 *   - { handled: false } when no agent token is present (human JWT path continues untouched)
 *   - { handled: true, ok: true, agentUser } when verified
 *   - { handled: true, ok: false, status, code, message } when rejected
 */
async function tryAuthenticateAgentService(req, envObj = process.env) {
  const rawToken = extractAgentTokenFromRequest(req);
  if (!rawToken) return { handled: false };

  // Strict primary-tenant lock (Rule 228 / Rule 259)
  const tenantCandidates = [
    req.headers?.['x-tenant-id'],
    req.query?.tenantId,
    req.body?.tenantId,
  ].filter((v) => v !== undefined && v !== null && String(v).trim() !== '');

  for (const rawTid of tenantCandidates) {
    if (normalizeTenantId(rawTid) !== DEFAULT_TENANT_ID) {
      return {
        handled: true,
        ok: false,
        status: 403,
        code: 'AGENT_PRIMARY_TENANT_ONLY',
        message: `Forbidden: Agent service accounts are locked strictly to ${DEFAULT_TENANT_ID}.`,
      };
    }
  }

  const agentUser = await resolveAgentServiceAccount(rawToken, envObj);
  if (!agentUser) {
    return {
      handled: true,
      ok: false,
      status: 401,
      code: 'INVALID_AGENT_TOKEN',
      message: 'Unauthorized: Invalid or inactive agent service token.',
    };
  }

  req.user = agentUser;
  req.actorAgentId = agentUser.actorAgentId;
  req.tenantId = DEFAULT_TENANT_ID;
  return { handled: true, ok: true, agentUser };
}

/**
 * Route-level least-privilege scope guard.
 * Human users pass through unchanged (existing Grant Access rules govern humans).
 * Agent service accounts MUST hold the required scope flag.
 */
function requireAgentScope(scopeName) {
  return (req, res, next) => {
    if (!req.user || !req.user.isAgentServiceAccount) {
      return next();
    }
    const scopes = req.user.agentScopes || {};
    if (scopes[scopeName] === true) {
      return next();
    }
    return res.status(403).json({
      status: 403,
      code: 'AGENT_SCOPE_FORBIDDEN',
      actorAgentId: req.user.actorAgentId,
      requiredScope: scopeName,
      message: `Forbidden: Agent "${req.user.actorAgentId}" lacks required scope "${scopeName}".`,
    });
  };
}

/**
 * Pure route-level scope resolver for general /endpoint/* & /api/* requests made by agent service accounts.
 */
function checkAgentRouteAuthorization(agentUser, method, pathStr, body = {}) {
  if (!agentUser || !agentUser.isAgentServiceAccount) {
    return { allowed: true };
  }
  const m = String(method || 'GET').toUpperCase();
  const p = String(pathStr || '').toLowerCase();
  const scopes = agentUser.agentScopes || {};
  const aid = agentUser.actorAgentId;

  // Marketing publishing hard-lock: nairobi-marketing can read/draft, never auto-publish externally
  if (
    m !== 'GET' &&
    (p.includes('/marketing/send') || p.includes('/marketing/publish') || p.includes('/marketing/broadcast'))
  ) {
    if (aid === 'nairobi-marketing' || !scopes.agentManageMarketing) {
      return {
        allowed: false,
        status: 403,
        code: 'AGENT_MARKETING_PUBLISH_REQUIRES_CEO',
        message: 'Forbidden: External marketing publishing requires explicit CEO approval; agent may draft only.',
      };
    }
  }

  // Draft-only PO guardrail: agentDraftPO cannot mark PO Approved or Paid
  if (
    m !== 'GET' &&
    (p.includes('/purchaseorder') || p.includes('/purchase-order') || p.includes('/create-purchase') || p.includes('/update-purchase'))
  ) {
    if (!scopes.agentDraftPO) {
      return {
        allowed: false,
        status: 403,
        code: 'AGENT_SCOPE_FORBIDDEN',
        message: `Forbidden: Agent "${aid}" lacks scope "agentDraftPO".`,
      };
    }
    const reqStatus = String(body?.status || '').trim().toUpperCase();
    if (reqStatus && ['APPROVED', 'PAID', 'INVOICED', 'COMPLETED'].includes(reqStatus)) {
      return {
        allowed: false,
        status: 403,
        code: 'AGENT_PO_DRAFT_ONLY',
        message: `Forbidden: Agent "${aid}" may only create/update Draft purchase records (cannot set status="${body.status}").`,
      };
    }
  }

  // Read-scope checks by domain
  if (m === 'GET') {
    if (p.includes('/marketing') || p.includes('/item-shop') || p.includes('/item')) {
      if (scopes.agentManageMarketing || scopes.agentReadSupply || scopes.agentReadOps || scopes.agentReadFinance) {
        return { allowed: true };
      }
      return {
        allowed: false,
        status: 403,
        code: 'AGENT_SCOPE_FORBIDDEN',
        message: `Forbidden: Agent "${aid}" lacks read scope for ${pathStr}.`,
      };
    }
    if (p.includes('/bank-account') || p.includes('/invoice') || p.includes('/payment') || p.includes('/expense') || p.includes('/cash') || p.includes('/pos') || p.includes('/dashboard')) {
      if (scopes.agentReadFinance) return { allowed: true };
      return {
        allowed: false,
        status: 403,
        code: 'AGENT_SCOPE_FORBIDDEN',
        message: `Forbidden: Agent "${aid}" lacks scope "agentReadFinance".`,
      };
    }
    if (p.includes('/employee') || p.includes('/payroll') || p.includes('/planing')) {
      if (scopes.agentReadHR || scopes.agentReadOps || scopes.agentReadFinance) return { allowed: true };
      return {
        allowed: false,
        status: 403,
        code: 'AGENT_SCOPE_FORBIDDEN',
        message: `Forbidden: Agent "${aid}" lacks scope "agentReadHR".`,
      };
    }
  }

  return { allowed: true };
}

function purgeExpiredMemoryIdempotency() {
  const now = Date.now();
  for (const [k, entry] of memoryIdempotencyCache.entries()) {
    if (now >= entry.expiresAt) memoryIdempotencyCache.delete(k);
  }
}

/**
 * Middleware enforcing:
 * 1. Route-level least-privilege scope checks for agent service accounts.
 * 2. Mandatory Idempotency-Key + 24h replay cache on agent POST/PUT/PATCH writes.
 * 3. Immutable actorAgentId attribution on request body and audit logs.
 * Human user requests pass through with zero overhead or behavior change.
 */
async function enforceAgentWriteGuardrails(req, res, next) {
  if (!req.user || !req.user.isAgentServiceAccount) {
    return next();
  }

  const actorAgentId = req.user.actorAgentId;
  const method = String(req.method || 'GET').toUpperCase();
  const routePath = req.originalUrl || req.path || '';

  const authz = checkAgentRouteAuthorization(req.user, method, routePath, req.body);
  if (!authz.allowed) {
    return res.status(authz.status || 403).json({
      status: authz.status || 403,
      code: authz.code || 'AGENT_SCOPE_FORBIDDEN',
      actorAgentId,
      message: authz.message,
    });
  }

  const isWriteMethod = method === 'POST' || method === 'PUT' || method === 'PATCH';
  if (!isWriteMethod) {
    return next();
  }

  const rawKey = req.headers?.['idempotency-key'] || req.headers?.['x-idempotency-key'];
  const idempotencyKey = typeof rawKey === 'string' ? rawKey.trim() : '';
  if (!idempotencyKey || idempotencyKey.length < 4 || idempotencyKey.length > 160) {
    return res.status(400).json({
      status: 400,
      code: 'IDEMPOTENCY_KEY_REQUIRED',
      actorAgentId,
      message: 'Idempotency-Key header (4-160 chars) is required for all agent write operations.',
    });
  }

  const tenantId = DEFAULT_TENANT_ID;
  const cacheKey = `${tenantId}:${actorAgentId}:${idempotencyKey}`;
  purgeExpiredMemoryIdempotency();

  // Check in-memory cache first
  const memHit = memoryIdempotencyCache.get(cacheKey);
  if (memHit && Date.now() < memHit.expiresAt) {
    res.setHeader('X-Idempotency-Replayed', 'true');
    res.setHeader('X-Actor-Agent-Id', actorAgentId);
    return res.status(memHit.statusCode).json(memHit.responseBody);
  }

  // Check MongoDB 24h TTL store
  if (mongoose.connection.readyState === 1) {
    try {
      const dbHit = await AgentIdempotency.findOne({ tenantId, actorAgentId, idempotencyKey }).lean();
      if (dbHit) {
        memoryIdempotencyCache.set(cacheKey, {
          statusCode: dbHit.statusCode || 200,
          responseBody: dbHit.responseBody,
          expiresAt: Date.now() + IDEMPOTENCY_TTL_MS,
        });
        res.setHeader('X-Idempotency-Replayed', 'true');
        res.setHeader('X-Actor-Agent-Id', actorAgentId);
        return res.status(dbHit.statusCode || 200).json(dbHit.responseBody);
      }
    } catch (err) {
      console.warn('[AgentIdempotency] DB lookup warning:', err.message);
    }
  }

  // Inject immutable actorAgentId attribution
  if (req.body && typeof req.body === 'object' && !Array.isArray(req.body)) {
    req.body.actorAgentId = actorAgentId;
    if (req.body.Create && typeof req.body.Create === 'object') {
      req.body.Create.actorAgentId = actorAgentId;
    }
  }
  res.setHeader('X-Actor-Agent-Id', actorAgentId);

  // Intercept res.json to persist idempotency record & emit immutable audit log
  const origJson = res.json.bind(res);
  res.json = (payload) => {
    const statusCode = res.statusCode || 200;
    if (statusCode >= 200 && statusCode < 400) {
      memoryIdempotencyCache.set(cacheKey, {
        statusCode,
        responseBody: payload,
        expiresAt: Date.now() + IDEMPOTENCY_TTL_MS,
      });
      if (mongoose.connection.readyState === 1) {
        AgentIdempotency.updateOne(
          { tenantId, actorAgentId, idempotencyKey },
          {
            $setOnInsert: {
              tenantId,
              actorAgentId,
              idempotencyKey,
              method,
              path: routePath,
              statusCode,
              responseBody: payload,
              createdAt: new Date(),
            },
          },
          { upsert: true }
        ).catch(() => {});
      }
    }
    console.log(
      `[AgentAudit] actorAgentId=${actorAgentId} method=${method} path=${routePath} status=${statusCode} idempotencyKey=${idempotencyKey}`
    );
    return origJson(payload);
  };

  return next();
}

function clearIdempotencyCacheForTests() {
  memoryIdempotencyCache.clear();
}

module.exports = {
  AGENT_DESK_PROFILES,
  VALID_AGENT_IDS,
  sha256Hex,
  timingSafeHexEqual,
  extractAgentTokenFromRequest,
  loadEnvAgentTokenMap,
  buildAgentUserObject,
  resolveAgentServiceAccount,
  tryAuthenticateAgentService,
  requireAgentScope,
  checkAgentRouteAuthorization,
  enforceAgentWriteGuardrails,
  clearIdempotencyCacheForTests,
};
