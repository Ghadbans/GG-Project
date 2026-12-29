const { BufferJSON, initAuthCreds, proto } = require('@whiskeysockets/baileys');
const WhatsAppCloudSession = require('../model/whatsappCloudSessionSchema');
const { DEFAULT_TENANT_ID, runWithTenant } = require('../utils/tenantContext');

/**
 * Rule 229 (SaaS Phase 2A): Tenant-scoped Baileys auth state backed by MongoDB.
 * Defaults to `DEFAULT_TENANT_ID` (`global-gate-sarl`) so existing production
 * Global Gate SARL Cloud WhatsApp session remains 100% untouched.
 */
const useMongoAuthState = async (tenantId = DEFAULT_TENANT_ID) => {
  const scopedTenantId = String(tenantId || DEFAULT_TENANT_ID).trim().toLowerCase() || DEFAULT_TENANT_ID;
  const withScope = (fn) => runWithTenant({ tenantId: scopedTenantId, isSuperAdmin: false, bypassTenant: false }, fn);

  const writeData = async (data, key) => {
    try {
      const serialized = JSON.stringify(data, BufferJSON.replacer);
      await withScope(() =>
        WhatsAppCloudSession.findOneAndUpdate(
          { tenantId: scopedTenantId, key },
          { $set: { tenantId: scopedTenantId, value: serialized, updatedAt: new Date() } },
          { upsert: true, new: true }
        )
      );
    } catch (err) {
      console.warn(`[MongoAuthState:${scopedTenantId}] Error writing ${key}:`, err.message);
    }
  };

  const readData = async (key) => {
    try {
      const doc = await withScope(() =>
        WhatsAppCloudSession.findOne({ tenantId: scopedTenantId, key }).lean()
      );
      if (!doc || !doc.value) return null;
      return JSON.parse(doc.value, BufferJSON.reviver);
    } catch (err) {
      console.warn(`[MongoAuthState:${scopedTenantId}] Error reading ${key}:`, err.message);
      return null;
    }
  };

  const removeData = async (key) => {
    try {
      await withScope(() =>
        WhatsAppCloudSession.deleteOne({ tenantId: scopedTenantId, key })
      );
    } catch (err) {
      console.warn(`[MongoAuthState:${scopedTenantId}] Error removing ${key}:`, err.message);
    }
  };

  const creds = (await readData('creds')) || initAuthCreds();

  return {
    state: {
      creds,
      keys: {
        get: async (type, ids) => {
          const data = {};
          await Promise.all(
            ids.map(async (id) => {
              let value = await readData(`${type}-${id}`);
              if (type === 'app-state-sync-key' && value) {
                value = proto.Message.AppStateSyncKeyData.fromObject(value);
              }
              data[id] = value;
            })
          );
          return data;
        },
        set: async (data) => {
          const tasks = [];
          for (const category in data) {
            for (const id in data[category]) {
              const value = data[category][id];
              const key = `${category}-${id}`;
              tasks.push(value ? writeData(value, key) : removeData(key));
            }
          }
          await Promise.all(tasks);
        }
      }
    },
    saveCreds: () => writeData(creds, 'creds'),
    clearSession: async () => {
      try {
        await withScope(() =>
          WhatsAppCloudSession.deleteMany({ tenantId: scopedTenantId })
        );
      } catch (err) {
        console.warn(`[MongoAuthState:${scopedTenantId}] Error clearing session:`, err.message);
      }
    }
  };
};

module.exports = useMongoAuthState;
