const {
  DEFAULT_TENANT_ID,
  getTenantContext,
  buildTenantFilter,
  mergeTenantFilter,
} = require('./tenantContext');

const QUERY_HOOKS = [
  'find',
  'findOne',
  'findOneAndUpdate',
  'findOneAndDelete',
  'findOneAndReplace',
  'updateOne',
  'updateMany',
  'deleteOne',
  'deleteMany',
  'count',
  'countDocuments',
  'distinct',
];

const UPDATE_HOOKS = new Set([
  'findOneAndUpdate',
  'findOneAndReplace',
  'updateOne',
  'updateMany',
]);

/**
 * Global Mongoose multi-tenant isolation plugin (Rule 223).
 *
 * Automatically:
 * 1. Adds `tenantId` (indexed String, default DEFAULT_TENANT_ID) to every tenant-scoped schema.
 * 2. Injects `tenantId` filter into all read/update/delete/count/distinct queries and aggregate pipelines
 *    when executing inside an active `tenantContext` (AsyncLocalStorage) unless `bypassTenant: true`.
 * 3. Stamps `tenantId` on `save` and `insertMany`, and strips any attempted cross-tenant `tenantId` mutation.
 */
function mongooseTenantPlugin(schema) {
  if (schema.get('tenantScoped') === false) {
    return;
  }

  // Inject tenantId path if not explicitly defined on the schema
  if (!schema.path('tenantId')) {
    schema.add({
      tenantId: {
        type: String,
        required: true,
        default: DEFAULT_TENANT_ID,
        trim: true,
        lowercase: true,
        index: true,
      },
    });
  }

  // 1. Query middleware (find, findOne, update*, delete*, count*, distinct)
  for (const hookName of QUERY_HOOKS) {
    schema.pre(hookName, function tenantQueryPreHook(next) {
      try {
        const opts = typeof this.getOptions === 'function' ? this.getOptions() : this.options;
        if (opts && opts.bypassTenant === true) {
          return next();
        }
        const ctx = getTenantContext();
        if (!ctx || ctx.bypassTenant || !ctx.tenantId) {
          return next();
        }

        const tenantFilter = buildTenantFilter(ctx.tenantId);
        const currentFilter = typeof this.getFilter === 'function' ? this.getFilter() : this._conditions;
        const merged = mergeTenantFilter(currentFilter, tenantFilter);
        if (typeof this.setQuery === 'function') {
          this.setQuery(merged);
        } else {
          this._conditions = merged;
        }

        // Prevent callers from spoofing/moving a document to another tenant via update payload
        if (UPDATE_HOOKS.has(hookName) && typeof this.getUpdate === 'function') {
          const update = this.getUpdate();
          if (update && typeof update === 'object' && !Array.isArray(update)) {
            if (update.tenantId !== undefined) {
              delete update.tenantId;
            }
            if (update.$set && typeof update.$set === 'object' && update.$set.tenantId !== undefined) {
              delete update.$set.tenantId;
            }
            if (update.$unset && typeof update.$unset === 'object' && update.$unset.tenantId !== undefined) {
              delete update.$unset.tenantId;
            }
          }
        }
        return next();
      } catch (err) {
        return next(err);
      }
    });
  }

  // 2. Aggregate middleware: prepend $match stage with tenant filter
  schema.pre('aggregate', function tenantAggregatePreHook(next) {
    try {
      if (this.options && this.options.bypassTenant === true) {
        return next();
      }
      const ctx = getTenantContext();
      if (!ctx || ctx.bypassTenant || !ctx.tenantId) {
        return next();
      }
      const tenantFilter = buildTenantFilter(ctx.tenantId);
      const pipeline = this.pipeline();
      if (Array.isArray(pipeline)) {
        pipeline.unshift({ $match: tenantFilter });
      }
      return next();
    } catch (err) {
      return next(err);
    }
  });

  // 3. Document save middleware: stamp tenantId on create & prevent cross-tenant reassignment
  schema.pre('save', function tenantSavePreHook(next) {
    try {
      const ctx = getTenantContext();
      if (ctx && !ctx.bypassTenant && ctx.tenantId) {
        if (this.isNew) {
          this.tenantId = ctx.tenantId;
        } else if (this.isModified('tenantId') && this.tenantId !== ctx.tenantId) {
          this.tenantId = ctx.tenantId;
        }
      } else if (!this.tenantId) {
        this.tenantId = DEFAULT_TENANT_ID;
      }
      return next();
    } catch (err) {
      return next(err);
    }
  });

  // 4. Bulk insertMany middleware
  schema.pre('insertMany', function tenantInsertManyPreHook(next, docs) {
    try {
      const ctx = getTenantContext();
      const targetTenantId = ctx && !ctx.bypassTenant && ctx.tenantId ? ctx.tenantId : DEFAULT_TENANT_ID;
      if (Array.isArray(docs)) {
        for (const doc of docs) {
          if (doc && typeof doc === 'object') {
            if (ctx && !ctx.bypassTenant && ctx.tenantId) {
              doc.tenantId = targetTenantId;
            } else if (!doc.tenantId) {
              doc.tenantId = targetTenantId;
            }
          }
        }
      }
      return next();
    } catch (err) {
      return next(err);
    }
  });
}

module.exports = { mongooseTenantPlugin };
