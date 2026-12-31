const express = require("express");
const Route = express.Router();

const { authenticate, getAuthorizedBranchFilter, isMasterOrCEO } = require("../Middleware/auth");
const { resolveNormalizedUnitCostUSD, evaluatePurchaseLinePriceGuard } = require("../utils/purchasePriceGuard");
const { buildExactProjectCodeRegex, buildMissingFieldCondition } = require("../utils/projectIsolationUtils");
const { buildSearchDateConditions, buildColumnFilterCondition, mergeQueryCondition } = require("../utils/queryFilterUtils");
const {
  isSupplierReturn,
  validateSupplierReturnQuantitiesPure,
  enrichSupplierReturnPayload,
  syncItemPurchaseReturns,
} = require("../utils/supplierReturnUtils");

function branchFilter(req) {
  return getAuthorizedBranchFilter(req, req.query?.branchId);
}
const cors = require("cors");
const multer = require("multer");
const ALLOWED_ITEM_IMAGE_MIMES = new Set(['image/png', 'image/jpeg', 'image/jpg', 'image/webp', 'image/gif']);
const storage = multer.memoryStorage();
const upload = multer({
  storage,
  limits: { fileSize: 15 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (ALLOWED_ITEM_IMAGE_MIMES.has(String(file.mimetype || '').toLowerCase())) {
      return cb(null, true);
    }
    return cb(new Error('Unsupported item image format'));
  }
});

let customerSchema = require("../model/Model");
let dailyExpenseSchema = require("../model/dailyExpenseSchema");
let dailyReportSchema = require("../model/dailyReportSchema");
let employeeAttendanceShema = require("../model/employeeAttendanceSchema");
let employeeSchema = require("../model/employeeSchema");
let employeeUserSchema = require("../model/employeeUserSchema");
let invoiceSchema = require("../model/invoiceSchema");
let itemSchema = require("../model/itemSchema");
let paymentSchema = require("../model/paymentSchema");
let purchaseSchema = require("../model/purchaseSchema");
let recurringInvoiceSchema = require("../model/recurringInvoiceSchema");
let retainerInvoiceSchema = require("../model/retainerInvoiceSchema");
let companyProfileSchema = require("../model/companyProfileSchema");
let estimationSchema = require("../model/estimationSchema");
let projectSchema = require("../model/projectSchema");
let expenseSchema = require("../model/ExpenseSchema");
let dailyExpensesMonthlyTotalSchema = require("../model/dailyExpensesMonthlyTotalSchema");
let maintenanceSchema = require("../model/maintenanceSchema");
let dailyExpensesCategorySchema = require("../model/dailyExpensesCategorySchema");
let rateSchema = require("../model/rateSchema");
let itemCodeSchema = require("../model/itemCodeSchema");
let itemOutSchema = require("../model/itemOutSchema");
let commentSchema = require("../model/commentSchema");
let hiddenSchema = require("../model/hiddenSchema");
let imageSchema = require("../model/imageSchema");
let cashSchema = require("../model/cashSchema");
let itemPurchaseSchema = require("../model/itemPurchaseSchema");
let itemUnitSchema = require("../model/itemUnitSchema");
let itemReturnSchema = require("../model/itemReturnSchema");
let payRollSchema = require("../model/payRollSchema");
let paymentRateSchema = require("../model/paymentRateSchema");
let grantAccessSchema = require("../model/grantAccessSchema");
let messageSchema = require("../model/messageSchema");
let notificationSchema = require("../model/notificationSchema");
let purchaseOrderSchema = require("../model/purchaseOrderSchema");
let planingSchema = require("../model/planingSchema");
let posSchema = require("../model/posSchema");
let departmentSchema = require("../model/departmentSchema");
let SupplierSchema = require("../model/suppliersSchema");
let RateReturnSchema = require("../model/rateReturnSchema");
let itemTransferHistorySchema = require("../model/itemTransferHistorySchema");
const { calculateQuantity, validateGoodsStockAvailability, isServiceTypeItem } = require("../model/stockUtils");
const { parseSafeIdList, toSafeObjectId } = require("../utils/objectIdUtils");
const { computeItemPurchasePaymentState } = require("../utils/invoiceBalanceUtils");
const { syncLinkedBankFeeExpense, deleteLinkedBankFeeExpense } = require("../utils/bankFeeUtils");

const { object } = require("joi");
const { default: mongoose } = require("mongoose");

// const nodemailer = require('nodemailer');
// const crypto = require('crypto');
// const bcrypt = require('bcrypt');
// const employeeUserSchema = require('path/to/employeeUserSchema'); // Replace with your user schema
// const transporter = nodemailer.createTransport(/* Your email configuration */); // Setup your transporter


// CORS OPTIONS
var whitelist = ["http://localhost:8080", "http://localhost:4000"];
var corsOptionsDelegate = function (req, callback) {
  var corsOptions;
  if (whitelist.indexOf(req.header("Origin")) !== -1) {
    corsOptions = {
      origin: "*",
      methods: "GET,HEAD,PUT,PATCH,POST,DELETE",
    };
  } else {
    corsOptions = { origin: false }; // disable CORS for this request
  }
  callback(null, corsOptions);
};



// --- DELETE BRANCH ---

Route.route("/item", cors(corsOptionsDelegate)).get(async (req, res, next) => {
  try {
    const rawBranchId = req.query.branchId;
    const branchId = Array.isArray(rawBranchId) ? rawBranchId[0] : rawBranchId;
    const filter = (branchId && branchId !== 'ALL')
      ? (branchId === 'HQ' ? { $or: [{ branchId: 'HQ' }, { branchId: '' }, { branchId: null }, { branchId: { $exists: false } }] } : { branchId })
      : {};
    const projection = req.query.summary === 'true' 
      ? { itemName: 1, itemDescription: 1, itemUpc: 1, itemCategory: 1, itemBrand: 1, unit: 1, itemUnit: 1, cost: 1, itemCost: 1, price: 1, category: 1, storeName: 1, itemSellingPrice: 1, itemCostPrice: 1, itemQuantity: 1, stock: 1, typeItem: 1 } 
      : { data: 0 };
    const result = await itemSchema.find(filter, projection).sort({ _id: -1 }).lean().exec();
    (result || []).forEach(item => {
      if (item) {
        const t = String(item.typeItem || '').trim().toUpperCase();
        if (t === 'GOODS' || t === 'PRODUCT' || !t) {
          item.typeItem = 'Goods';
        } else if (t === 'SERVICES' || t === 'SERVICE') {
          item.typeItem = 'Services';
        }
      }
    });
    res.json({
      data: result,
      message: "Data successfully fetched!",
      status: 200,
    });
  } catch (err) {
    return next(err);
  }
});

Route.get('/item-usage', async (req, res) => {
  try {
    const rawBranchId = Array.isArray(req.query.branchId) ? req.query.branchId[0] : req.query.branchId;
    const branchQuery = {};
    if (rawBranchId && rawBranchId !== 'ALL' && rawBranchId !== 'null' && rawBranchId !== 'undefined') {
      const cleanBranch = String(rawBranchId).trim();
      if (cleanBranch === 'HQ') {
        branchQuery.$or = [{ branchId: 'HQ' }, { branchId: { $exists: false } }, { branchId: null }, { branchId: '' }];
      } else {
        branchQuery.branchId = cleanBranch;
      }
    }

    const rawYear = String(req.query.year || '').trim();
    const parsedYear = /^\d{4}$/.test(rawYear) ? parseInt(rawYear, 10) : null;
    const outQuery = { ...branchQuery };
    const returnQuery = { ...branchQuery };
    if (parsedYear) {
      const startOfYear = new Date(parsedYear, 0, 1, 0, 0, 0, 0);
      const endOfYear = new Date(parsedYear, 11, 31, 23, 59, 59, 999);
      outQuery.itemOutDate = { $gte: startOfYear, $lte: endOfYear };
      returnQuery.itemOutDate = { $gte: startOfYear, $lte: endOfYear };
    }

    const [items, outDocs, returnDocs] = await Promise.all([
      itemSchema.find(branchQuery, {
        itemName: 1, itemUpc: 1, itemCode: 1, code: 1, ItemNumber: 1,
        itemSellingPrice: 1, itemCostPrice: 1, buyingPrice: 1, costPrice: 1,
        itemQuantity: 1, typeItem: 1, branchId: 1
      }).lean(),
      itemOutSchema.find(outQuery, { itemsQtyArray: 1, itemOutDate: 1 }).lean(),
      itemReturnSchema.find(returnQuery, { itemsQtyArray: 1, itemOutDate: 1 }).lean()
    ]);

    // Flatten itemQtyArray from out and return
    const outArray = outDocs.flatMap(doc => doc.itemsQtyArray || []);
    const returnArray = returnDocs.flatMap(doc => doc.itemsQtyArray || []);

    // Helper to aggregate totals
    function aggregateTotals(arr, qtyKey) {
      const totals = {};
      arr.forEach(entry => {
        if (entry && entry.itemName && entry.itemName._id) {
          const id = entry.itemName._id.toString();
          const qty = Number(entry[qtyKey] || entry.itemOut || 0);
          const safeQty = Number.isFinite(qty) ? qty : 0;

          if (!totals[id]) {
            totals[id] = { count: 1, total: safeQty };
          } else {
            totals[id].count += 1;
            totals[id].total += safeQty;
          }
        }
      });
      return totals;
    }

    const outStats = aggregateTotals(outArray, "newItemOut");
    const returnStats = aggregateTotals(returnArray, "newItemOut");

    const round2 = (n) => Math.round(((Number(n) || 0) + Number.EPSILON) * 100) / 100;

    // Merge data into item catalog with full per-item profitability metrics
    const result = items.map(item => {
      const id = item._id.toString();
      const out = outStats[id] || { count: 0, total: 0 };
      const ret = returnStats[id] || { count: 0, total: 0 };
      const balanceQty = round2(out.total - ret.total);
      const sellRate = Number(item.itemSellingPrice) || 0;
      const costRate = Number(item.itemCostPrice ?? item.costPrice ?? item.buyingPrice ?? 0) || 0;
      const totalRevenue = round2(balanceQty * sellRate);
      const totalCost = round2(balanceQty * costRate);
      const netProfit = round2(totalRevenue - totalCost);
      const marginPct = totalRevenue > 0 ? round2((netProfit / totalRevenue) * 100) : (costRate > 0 && sellRate <= costRate ? -100 : 0);

      return {
        itemId: id,
        itemUpc: item.itemUpc,
        itemCode: item.itemCode || item.code || item.ItemNumber || '',
        itemName: item.itemName || '',
        Sell: sellRate,
        Cost: costRate,
        timesOut: out.count,
        totalQtyOut: round2(out.total),
        timesReturn: ret.count,
        totalQtyReturn: round2(ret.total),
        balanceQty,
        totalRevenue,
        totalCost,
        netProfit,
        marginPct
      };
    });

    // When year-filtered, prioritize items with actual movement; sort by highest balanceQty
    const filteredResult = parsedYear
      ? result.filter(r => r.totalQtyOut > 0 || r.totalQtyReturn > 0)
      : result;
    const sortedResult = filteredResult.sort((a, b) => b.balanceQty - a.balanceQty).slice(0, 1000);

    res.json(sortedResult);

  } catch (error) {
    console.error("Error getting item usage:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

Route.route("/item-Information").get(async (req, res) => {
  try {
    const { page = 1, limit = 100, search = '', filterField, filterValue } = req.query;
    const rawBranchId = req.query.branchId;
    const branchId = Array.isArray(rawBranchId) ? rawBranchId[0] : rawBranchId;
    const skip = (Number(page) - 1) * Number(limit);

    // Build the query object dynamically based on the filters
    const query = branchFilter(req);
    if (branchId && branchId !== 'ALL') query.branchId = branchId;
    if (search.trim()) {
      const rawTerms = search.trim().split(/\s+/);
      query.$and = rawTerms.map(rawTerm => {
        const term = new RegExp(rawTerm, 'i');
        const numTerm = isNaN(Number(rawTerm)) ? null : Number(rawTerm);
        return {
          $or: [
            { itemName: term },
            { itemBrand: term },
            { itemDescription: term },
            { itemCategory: term },
            { itemManufacturer: term },
            { itemStore: term },
            { itemSupplier: term },
            { unit: term },
            { condition: term },
            { typeItem: term },
            { itemDimension: term },
            { 'itemUpc.newCode': term },
            { 'itemUpc.itemNumber': numTerm },
          ],
        };
      });
    }
    if (filterField) {
      const colCond = buildColumnFilterCondition({
        filterField,
        filterOperator: req.query.filterOperator,
        filterValue,
        fieldMap: {
          itemNumber: 'itemUpc.itemNumber',
          itemName: 'itemName',
          itemCategory: 'itemCategory',
          itemBrand: 'itemBrand',
          itemDescription: 'itemDescription',
          itemManufacturer: 'itemManufacturer',
          itemStore: 'itemStore',
          itemQuantity: 'itemQuantity',
          itemCostPrice: 'itemCostPrice',
          itemSellingPrice: 'itemSellingPrice',
          unit: 'unit',
          typeItem: 'typeItem'
        },
        numericFields: ['itemNumber', 'itemQuantity', 'itemCostPrice', 'itemSellingPrice']
      });
      mergeQueryCondition(query, colCond);
    }

    const isSummary = req.query.summary === 'true';
    // Rule 159: Always strip heavy binary image Buffers (data) from paginated list responses;
    // single-item GET /get-item/:id still returns full image Buffer.
    const projection = isSummary
      ? { itemName: 1, itemCategory: 1, unit: 1, itemSellingPrice: 1, itemCostPrice: 1, itemUpc: 1, _id: 1, itemDescription: 1, itemBrand: 1, itemManufacturer: 1, typeItem: 1 }
      : { data: 0 };

    const [itemI, totalItem] = await Promise.all([
      itemSchema.find(query, projection).sort({ _id: -1 }).allowDiskUse(true).skip(skip).limit(Number(limit)).lean(),
      itemSchema.countDocuments(query),
    ]);

    // Rule 170: Without pulling heavy binary Buffers into list payloads (preserving Rule 159),
    // identify which items on the current page have a stored image so mobile/web lists can
    // render them via the lightweight authenticated GET /endpoint/item-image/:id endpoint.
    let itemsWithImageSet = new Set();
    if (!isSummary && Array.isArray(itemI) && itemI.length > 0) {
      const pageIds = itemI.map((it) => it && it._id).filter(Boolean);
      if (pageIds.length > 0) {
        const withImg = await itemSchema.find(
          { _id: { $in: pageIds }, data: { $exists: true, $ne: null } },
          { _id: 1 }
        ).lean();
        itemsWithImageSet = new Set((withImg || []).map((doc) => String(doc._id)));
      }
    }

    // Guarantee typeItem is normalized so client-side filters never mismatch case
    (itemI || []).forEach(item => {
      if (item) {
        const t = String(item.typeItem || '').trim().toUpperCase();
        if (t === 'GOODS' || t === 'PRODUCT' || !t) {
          item.typeItem = 'Goods';
        } else if (t === 'SERVICES' || t === 'SERVICE') {
          item.typeItem = 'Services';
        }
        if (!isSummary && item._id) {
          const idStr = String(item._id);
          const hasBinary = itemsWithImageSet.has(idStr);
          const existingUrl =
            item.imageUrl ||
            item.image ||
            item.imageURL ||
            item.imagesURL ||
            (Array.isArray(item.images) && item.images.length > 0 ? item.images[0] : null);
          item.hasImage = Boolean(hasBinary || existingUrl);
          if (!item.imageUrl) {
            item.imageUrl = existingUrl || (hasBinary ? `/endpoint/item-image/${idStr}` : null);
          }
        }
      }
    });

    res.status(200).json({ itemI, data: itemI, totalItem, totalPages: Math.ceil(totalItem / Number(limit)) });
  } catch (error) {
    res.status(500).json({ message: "An error occurred while fetching data.", error: error.message });
  }
});

Route.route("/item-shop").get(async (req, res) => {
  try {
    const {page = 1, limit = 60, search = '', typeItem = ''} = req.query;
    const rawBranchId = req.query.branchId;
    const branchId = Array.isArray(rawBranchId) ? rawBranchId[0] : rawBranchId;
    const skip = (page - 1) * limit;

    const andConditions = [];
    const reqType = String(typeItem || '').trim().toLowerCase();
    if (reqType === 'goods' || reqType === 'product') {
      andConditions.push({
        $or: [
          { typeItem: /^goods$/i },
          { typeItem: /^product$/i },
          { typeItem: '' },
          { typeItem: null },
          { typeItem: { $exists: false } }
        ]
      });
    } else if (reqType === 'services' || reqType === 'service') {
      andConditions.push({
        $or: [
          { typeItem: /^services?$/i }
        ]
      });
    }
    if (branchId && branchId !== 'ALL') {
      if (branchId === 'HQ') {
        andConditions.push({
          $or: [
            { branchId: 'HQ' },
            { branchId: '' },
            { branchId: null },
            { branchId: { $exists: false } }
          ]
        });
      } else {
        andConditions.push({ branchId });
      }
    }

    if (search && search.trim()) {
      const rawTerms = search.trim().split(/\s+/).filter(Boolean);
      rawTerms.forEach(rawTerm => {
        const escaped = rawTerm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const term = new RegExp(escaped, 'i');
        const numTerm = !isNaN(Number(rawTerm)) && Number(rawTerm) > 0 ? Number(rawTerm) : null;
        const orConditions = [
          { itemName: term },
          { itemBrand: term },
          { itemDescription: term },
          { itemCategory: term },
          { itemManufacturer: term },
          { itemStore: term },
          { condition: term },
          { typeItem: term },
          { itemDimension: term },
          { unit: term },
          { 'itemUpc.newCode': term },
        ];
        if (numTerm !== null) {
          orConditions.push({ 'itemUpc.itemNumber': numTerm });
        }
        andConditions.push({ $or: orConditions });
      });
    }

    const query = andConditions.length > 0 ? { $and: andConditions } : {};

    const items = await itemSchema.find(query)
      .sort({ _id: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .select('typeItem itemName itemCategory itemQuantity itemDimension itemWeight unit itemUpc itemBrand itemManufacturer itemCostPrice itemSellingPrice itemDescription isUsed condition data contentType')
      .lean();

    // Guarantee typeItem is normalized so client-side filters never mismatch case
    (items || []).forEach(item => {
      if (item) {
        const t = String(item.typeItem || '').trim().toUpperCase();
        if (t === 'GOODS' || t === 'PRODUCT' || !t) {
          item.typeItem = 'Goods';
        } else if (t === 'SERVICES' || t === 'SERVICE') {
          item.typeItem = 'Services';
        }
      }
    });

    const totalItem = await itemSchema.countDocuments(query);

    res.status(200).json({
      items,
      totalItem,
      totalPages: Math.ceil(totalItem/limit)
    })

  } catch (error) {
    res.status(500).json({msg:"service error"})
  }
})

Route.route("/get-last-saved-item/:category").get(async(req,res, next)=>{
  const category = req.params.category;
  try {
    const last = await itemSchema.findOne({'itemUpc.newCode':category}).sort({
      'itemUpc.itemNumber': -1
    }).exec();
    res.json(last)
  } catch (error) {
    next(error);
  }
})
// Create item
Route.route("/create-item").post(async (req, res, next) => {
 const{
  typeItem,itemName,itemStore,unit
  ,itemDimension,
  itemWeight,itemCategory,itemUpc,itemManufacturer,
  itemBrand,itemCostPrice,
  itemQuantity,itemSellingPrice,itemDescription,
  stockOnHand,Creates,
  isUsed,condition,
  branchId } = req.body
try {
  const itemIsUsed = isUsed || (itemName || '').includes('Ⓤ') || condition === 'Used';
  const itemCondition = condition || (itemIsUsed ? 'Used' : 'New');
  let finalItemName = (itemName || '').trim();
  if (itemIsUsed) {
    const clean = finalItemName.replace(/Ⓤ/g, '').trim();
    finalItemName = clean ? `${clean} Ⓤ` : 'Ⓤ';
  }

  const isSvc = isServiceTypeItem(typeItem);
  const safeInitialQty = isSvc ? 0 : Math.max(0, parseFloat(itemQuantity) || 0);

  if (!isSvc && itemUpc && itemUpc.newCode) {
    const matchStage = branchId ? { branchId, itemCategory } : { itemCategory };
    const aggResult = await itemSchema.aggregate([
      { $match: matchStage },
      { $group: { _id: null, maxNum: { $max: '$itemUpc.itemNumber' } } }
    ]);
    const maxNum = aggResult.length > 0 ? (aggResult[0].maxNum || 0) : 0;
    const itemNumberInt = parseInt(itemUpc.itemNumber) || 0;
    const finalNumber = (itemNumberInt > maxNum) ? itemNumberInt : maxNum + 1;
    req.body.itemUpc = req.body.itemUpc || {};
    req.body.itemUpc.itemNumber = finalNumber;

    await itemSchema.create({
      typeItem, itemName: finalItemName, itemStore, unit, itemDimension,
      itemWeight, itemCategory, itemUpc: {
        itemNumber: finalNumber,
        newCode: itemUpc.newCode
      }, itemManufacturer,
      itemBrand, itemCostPrice,
      itemQuantity: safeInitialQty,
      openingStock: safeInitialQty,
      itemSellingPrice, itemDescription,
      stockOnHand, Creates,
      isUsed: itemIsUsed,
      condition: itemCondition,
      branchId
    }).then((result) => {
      res.json({ data: result, message: "Data successfully added.", status: 200 });
    }).catch((err) => {
      return next(err);
    });
  } else {
    await itemSchema.create({
      typeItem, itemName: finalItemName, itemStore, unit,
      itemDimension,
      itemWeight, itemCategory, itemUpc, itemManufacturer,
      itemBrand, itemCostPrice,
      itemQuantity: safeInitialQty,
      openingStock: safeInitialQty,
      itemSellingPrice, itemDescription,
      stockOnHand, Creates,
      isUsed: itemIsUsed,
      condition: itemCondition,
      branchId
    }).then((result) => {
      res.json({
        data: result,
        message: "Data successfully added.",
        status: 200,
      });
    }).catch((err) => {
      return next(err);
    });
  }
} catch (error) {
  next(error);
}
});

function decodeItemImageBuffer(rawData, rawContentType) {
  if (!rawData) return null;
  let buf = null;
  if (Buffer.isBuffer(rawData)) {
    buf = rawData;
  } else if (rawData.buffer && Buffer.isBuffer(rawData.buffer)) {
    buf = rawData.buffer;
  } else if (rawData.data && Array.isArray(rawData.data)) {
    buf = Buffer.from(rawData.data);
  } else if (typeof rawData === 'string') {
    buf = Buffer.from(rawData, 'utf8');
  }
  if (!buf || buf.length === 0) return null;

  let contentType = String(rawContentType || '').trim().toLowerCase();

  // Rule 36: Handle legacy records where ASCII Base64 or Data URLs were stored inside Buffer
  const head = buf.slice(0, 64).toString('utf8').trim();
  if (head.startsWith('data:image/')) {
    const fullStr = buf.toString('utf8').trim();
    const match = fullStr.match(/^data:(image\/[a-z0-9.+-]+);base64,([\s\S]+)$/i);
    if (match) {
      contentType = match[1].toLowerCase();
      buf = Buffer.from(match[2].replace(/\s+/g, ''), 'base64');
    }
  } else if (
    head.startsWith('iVBOR') ||
    head.startsWith('/9j/') ||
    head.startsWith('R0lGOD') ||
    head.startsWith('UklGR')
  ) {
    const b64Str = buf.toString('utf8').replace(/\s+/g, '');
    const decoded = Buffer.from(b64Str, 'base64');
    if (decoded.length > 0) {
      buf = decoded;
    }
  }

  if (!buf || buf.length === 0) return null;

  // Detect MIME type from magic bytes when possible
  if (buf.length >= 4) {
    if (buf[0] === 0xFF && buf[1] === 0xD8 && buf[2] === 0xFF) {
      contentType = 'image/jpeg';
    } else if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4E && buf[3] === 0x47) {
      contentType = 'image/png';
    } else if (buf[0] === 0x47 && buf[1] === 0x49 && buf[2] === 0x46) {
      contentType = 'image/gif';
    } else if (buf[0] === 0x52 && buf[1] === 0x49 && buf[2] === 0x46 && buf[3] === 0x46) {
      contentType = 'image/webp';
    }
  }

  if (!ALLOWED_ITEM_IMAGE_MIMES.has(contentType)) {
    contentType = 'image/jpeg';
  }
  return { buffer: buf, contentType };
}

Route.route("/item-image/:id").get(async (req, res, next) => {
  try {
    const safeId = toSafeObjectId(req.params.id);
    if (!safeId) {
      return res.status(400).json({ message: "Invalid item ID." });
    }
    const item = await itemSchema.findById(safeId, { data: 1, contentType: 1 }).lean();
    if (!item || !item.data) {
      return res.status(404).send("Item image not found");
    }
    const decoded = decodeItemImageBuffer(item.data, item.contentType);
    if (!decoded) {
      return res.status(404).send("Item image not found");
    }
    res.set("Content-Type", decoded.contentType);
    res.set("Content-Length", String(decoded.buffer.length));
    res.set("X-Content-Type-Options", "nosniff");
    res.set("Cross-Origin-Resource-Policy", "cross-origin");
    res.set("Cache-Control", "private, max-age=3600");
    return res.status(200).send(decoded.buffer);
  } catch (err) {
    return next(err);
  }
});

Route.route("/get-item/:id").get(async (req, res, next) => {
  const safeId = toSafeObjectId(req.params.id);
  if (!safeId) {
    return res.status(400).json({ message: "Invalid item ID." });
  }
  await itemSchema
    .findById(safeId)
    .lean()
    .then((result) => {
      if (result) {
        const hasBinary = Boolean(result.data && (Buffer.isBuffer(result.data) ? result.data.length > 0 : true));
        const existingUrl =
          result.imageUrl ||
          result.image ||
          result.imageURL ||
          result.imagesURL ||
          (Array.isArray(result.images) && result.images.length > 0 ? result.images[0] : null);
        result.hasImage = Boolean(hasBinary || existingUrl);
        if (!result.imageUrl && (existingUrl || hasBinary)) {
          result.imageUrl = existingUrl || `/endpoint/item-image/${result._id}`;
        }
      }
      res.json({
        data: result,
        message: "Data successfully retrieved.",
        status: 200,
      });
    })
    .catch((err) => {
      return next(err);
    });
});

Route.route("/low-margin-item").get(async (req,res) => {
  try {
    const lowMarginItems = await itemSchema.find({
      $expr:{
        $lte:['$itemSellingPrice',{$multiply:['$itemCostPrice',1.3]}]
      }
    }, { data: 0 }).lean();
  res.status(200).json({
    success: true,
    data: lowMarginItems
  })
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "An Error Occurred"
    })
  }
})
// Update single item (Rule 159: partial updates NEVER blank itemName/itemDescription across historical collections)
Route.route("/update-item/:id").put(async (req, res, next) => {
  const id = req.params.id;
  const updateBody = { ...req.body };
  delete updateBody._id;
  delete updateBody.__v;

  const hasItemName = updateBody.itemName !== undefined && String(updateBody.itemName).trim() !== '';
  const hasItemDescription = updateBody.itemDescription !== undefined;

  let finalItemName = hasItemName ? String(updateBody.itemName).trim() : '';
  const itemIsUsed = updateBody.isUsed || finalItemName.includes('Ⓤ') || updateBody.condition === 'Used';
  if (itemIsUsed && finalItemName) {
    const clean = finalItemName.replace(/Ⓤ/g, '').trim();
    finalItemName = clean ? `${clean} Ⓤ` : 'Ⓤ';
    updateBody.itemName = finalItemName;
    updateBody.isUsed = true;
    updateBody.condition = 'Used';
  } else if (hasItemName) {
    updateBody.itemName = finalItemName;
  }

  try {
    const result = await itemSchema.findByIdAndUpdate(
      id,
      { $set: updateBody },
      { new: true }
    );

    if (hasItemName || hasItemDescription) {
      const itemsCascadeSet = {};
      const qtyArrayCascadeSet = {};
      if (hasItemName) {
        itemsCascadeSet['items.$.itemName.itemName'] = finalItemName;
        qtyArrayCascadeSet['itemsQtyArray.$.itemName.itemName'] = finalItemName;
      }
      if (hasItemDescription) {
        itemsCascadeSet['items.$.itemDescription'] = updateBody.itemDescription;
        qtyArrayCascadeSet['itemsQtyArray.$.itemDescription'] = updateBody.itemDescription;
      }

      await Promise.all([
        invoiceSchema.updateMany({ 'items.itemName._id': id }, { $set: itemsCascadeSet }),
        estimationSchema.updateMany({ 'items.itemName._id': id }, { $set: itemsCascadeSet }),
        purchaseSchema.updateMany({ 'items.itemName._id': id }, { $set: itemsCascadeSet }),
        maintenanceSchema.updateMany({ 'items.itemName._id': id }, { $set: itemsCascadeSet }),
        itemPurchaseSchema.updateMany({ 'items.itemName._id': id }, { $set: itemsCascadeSet }),
        itemOutSchema.updateMany({ 'itemsQtyArray.itemName._id': id }, { $set: qtyArrayCascadeSet }),
        itemReturnSchema.updateMany({ 'itemsQtyArray.itemName._id': id }, { $set: qtyArrayCascadeSet })
      ]);
    }

    res.json({
      data: result,
      msg: "Data successfully updated.",
    });
  } catch (error) {
    return next(error);
  }
});

Route.route("/delete-item/:id").delete(async (req, res, next) => {
  await itemSchema
    .findByIdAndRemove(req.params.id)
    .then(() => {
      res.json({
        msg: "Data successfully updated.",
      });
    })
    .catch((err) => {
      return next(err);
    });
});

Route.route("/remove-item").delete(async (req, res, next) => {
  await itemSchema
    .findByIdAndRemove(req.params._id)
    .then(() => {
      res.json({
        msg: "Data successfully updated.",
      });
    })
    .catch((err) => {
      return next(err);
    });
});

Route.route("/itemUnit", cors(corsOptionsDelegate)).get(
  async (req, res, next) => {
    await itemUnitSchema
      .find()
      .then((result) => {
        res.json({
          data: result,
          message: "Data successfully fetched!",
          status: 200,
        });
      })
      .catch((err) => {
        return next(err);
      });
  }
);

Route.route("/create-itemUnit").post(async (req, res, next) => {
  await itemUnitSchema
    .create(req.body)
    .then((result) => {
      res.json({
        data: result,
        message: "Data successfully added.",
        status: 200,
      });
    })
    .catch((err) => {
      return next(err);
    });
});

Route.route("/itemCode", cors(corsOptionsDelegate)).get(
  async (req, res, next) => {
    await itemCodeSchema
      .find()
      .then((result) => {
        res.json({
          data: result,
          message: "Data successfully fetched!",
          status: 200,
        });
      })
      .catch((err) => {
        return next(err);
      });
  }
);

Route.route("/create-itemCode").post(async (req, res, next) => {
  await itemCodeSchema
    .create(req.body)
    .then((result) => {
      res.json({
        data: result,
        message: "Data successfully added.",
        status: 200,
      });
    })
    .catch((err) => {
      return next(err);
    });
});

Route.route("/get-itemCode/:id").get(async (req, res, next) => {
  await itemCodeSchema
    .findById(req.params.id, req.body)
    .then((result) => {
      res.json({
        data: result,
        message: "Data successfully retrieved.",
        status: 200,
      });
    })
    .catch((err) => {
      return next(err);
    });
});

Route.route("/update-itemCode/:id").put(async (req, res, next) => {
  await itemCodeSchema
    .findByIdAndUpdate(req.params.id, {
      $set: req.body,
    })
    .then((result) => {
      res.json({
        data: result,
        msg: "Data successfully updated.",
      });
    })
    .catch((err) => {
      return next(err);
    });
});

Route.route("/delete-itemCode/:id").delete(async (req, res, next) => {
  await itemCodeSchema
    .findByIdAndRemove(req.params.id)
    .then(() => {
      res.json({
        msg: "Data successfully updated.",
      });
    })
    .catch((err) => {
      return next(err);
    });
});

Route.route("/remove-itemCode").delete(async (req, res, next) => {
  await itemCodeSchema
    .findByIdAndRemove(req.params.id)
    .then(() => {
      res.json({
        msg: "Data successfully updated.",
      });
    })
    .catch((err) => {
      return next(err);
    });
});

Route.route("/itemOut", cors(corsOptionsDelegate)).get(
  async (req, res, next) => {
    try {
      const filter = req.query.branchId && req.query.branchId !== 'ALL' ? { branchId: req.query.branchId } : {};

      if (req.query.itemId) {
        let objectId = null;
        try { objectId = new mongoose.Types.ObjectId(req.query.itemId); } catch (e) {}
        
        if (objectId) {
          filter['itemsQtyArray'] = { $elemMatch: { 'itemName._id': { $in: [req.query.itemId, objectId] } } };
        } else {
          filter['itemsQtyArray'] = { $elemMatch: { 'itemName._id': req.query.itemId } };
        }
      }

      if (req.query.projectId || req.query.projectName) {
        let objectId = null;
        try { objectId = new mongoose.Types.ObjectId(req.query.projectId); } catch (e) {}
        const pIds = objectId ? [req.query.projectId, objectId] : (req.query.projectId ? [req.query.projectId] : []);
        let orConditions = [];
        if (pIds.length > 0) {
          orConditions.push(
            { 'reference._id': { $in: pIds } },
            { 'reference': { $in: pIds } },
            { 'POID': { $in: pIds } },
            { 'projectName._id': { $in: pIds } },
            { 'projectName': { $in: pIds } }
          );
        }
        if (req.query.projectName) {
          const rawName = String(req.query.projectName).trim();
          if (rawName && rawName !== 'null' && rawName !== 'undefined') {
            const escapedName = rawName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            const nameCond = {
              $or: [
                { 'projectName.projectName': new RegExp('^' + escapedName + '$', 'i') },
                { 'projectName.name': new RegExp('^' + escapedName + '$', 'i') },
                { 'reference.referenceName': new RegExp('^' + escapedName + '$', 'i') },
                { 'reference': new RegExp('^' + escapedName + '$', 'i') }
              ]
            };
            // Rule 180: Legacy exact-name fallback ONLY when no explicit reference._id / projectName._id exists
            if (pIds.length > 0) {
              orConditions.push({ $and: [buildMissingFieldCondition('reference._id'), buildMissingFieldCondition('projectName._id'), nameCond] });
            } else {
              orConditions.push(nameCond);
            }
          }
        }
        if (orConditions.length > 0) {
          filter['$or'] = orConditions;
        }
      }

      const result = await itemOutSchema.find(filter).sort({ _id: -1 }).lean().exec();
      res.json({ data: result, message: "Data successfully fetched!", status: 200 });
    } catch (err) {
      return next(err);
    }
  }
);

Route.route("/get-last-saved-itemOut").get(async(req,res, next)=>{
  try {
    const rawBranchId = req.query.branchId;
    const branchId = Array.isArray(rawBranchId) ? rawBranchId[0] : rawBranchId;
    const query = branchId && branchId !== 'ALL' ? { branchId } : {};
    const last = await itemOutSchema.findOne(query).sort({
    outNumber: -1
  }).exec();
    res.json(last)
  } catch (error) {
    next(error);
  }
})
// Create itemOut (Rule 159: Server-side Goods negative-stock validation, skipping Services)
Route.route("/create-itemOut").post(async (req, res, next) => {
  try {
    const branchId = req.body.branchId || 'HQ';
    const stockCheck = await validateGoodsStockAvailability({
      items: req.body.itemsQtyArray,
      qtyField: 'newItemOut'
    });
    if (!stockCheck.ok) {
      return res.status(400).json({
        code: 'INSUFFICIENT_STOCK',
        message: stockCheck.message,
        violations: stockCheck.violations
      });
    }

    let newOutNumber = req.body.outNumber;
    if (newOutNumber !== undefined) {
      const existing = await itemOutSchema.findOne({ branchId, outNumber: newOutNumber }).exec();
      if (existing) {
        const last = await itemOutSchema.findOne({ branchId }).sort({ outNumber: -1 }).exec();
        newOutNumber = last && last.outNumber ? parseInt(last.outNumber) + 1 : 1;
        req.body.outNumber = newOutNumber;
      }
    }

    const result = await itemOutSchema.create(req.body);
    res.json({ data: result, message: "Data successfully added.", status: 200 });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(500).json({ message: "Duplicate Item Out number detected. Please refresh and try again.", error: err });
    }
    return next(err);
  }
});

Route.route("/get-itemOut/:id").get(async (req, res, next) => {
  await itemOutSchema
    .findById(req.params.id)
    .then((result) => {
      res.json({
        data: result,
        message: "Data successfully retrieved.",
        status: 200,
      });
    })
    .catch((err) => {
      return next(err);
    });
});

Route.route("/update-itemOut/:id").put(async (req, res, next) => {
  try {
    const existingOut = await itemOutSchema.findById(req.params.id).lean();
    if (req.body.itemsQtyArray !== undefined) {
      const stockCheck = await validateGoodsStockAvailability({
        items: req.body.itemsQtyArray,
        qtyField: 'newItemOut',
        existingItems: existingOut?.itemsQtyArray || []
      });
      if (!stockCheck.ok) {
        return res.status(400).json({
          code: 'INSUFFICIENT_STOCK',
          message: stockCheck.message,
          violations: stockCheck.violations
        });
      }
    }
    const result = await itemOutSchema.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true }
    );
    res.json({ data: result, msg: "Data successfully updated." });
  } catch (err) {
    return next(err);
  }
});

Route.route("/delete-itemOut/:id").delete(async (req, res, next) => {
  try {
    await itemOutSchema.findByIdAndRemove(req.params.id);
    res.json({ msg: "Data successfully updated." });
  } catch (err) {
    return next(err);
  }
});

Route.route("/remove-itemOut").delete(async (req, res, next) => {
  await itemOutSchema
    .findByIdAndRemove(req.params.id)
    .then(() => {
      res.json({
        msg: "Data successfully updated.",
      });
    })
    .catch((err) => {
      return next(err);
    });
});

Route.route("/itemReturn", cors(corsOptionsDelegate)).get(
  async (req, res, next) => {
    try {
      const filter = req.query.branchId && req.query.branchId !== 'ALL' ? { branchId: req.query.branchId } : {};

      if (req.query.itemId) {
        let objectId = null;
        try { objectId = new mongoose.Types.ObjectId(req.query.itemId); } catch (e) {}
        
        if (objectId) {
          filter['itemsQtyArray'] = { $elemMatch: { 'itemName._id': { $in: [req.query.itemId, objectId] } } };
        } else {
          filter['itemsQtyArray'] = { $elemMatch: { 'itemName._id': req.query.itemId } };
        }
      }

      if (req.query.projectId || req.query.projectName) {
        let objectId = null;
        try { objectId = new mongoose.Types.ObjectId(req.query.projectId); } catch (e) {}
        const pIds = objectId ? [req.query.projectId, objectId] : (req.query.projectId ? [req.query.projectId] : []);
        let orConditions = [];
        if (pIds.length > 0) {
          orConditions.push(
            { 'reference._id': { $in: pIds } },
            { 'reference': { $in: pIds } },
            { 'POID': { $in: pIds } },
            { 'projectName._id': { $in: pIds } },
            { 'projectName': { $in: pIds } }
          );
        }
        if (req.query.projectName) {
          const rawName = String(req.query.projectName).trim();
          if (rawName && rawName !== 'null' && rawName !== 'undefined') {
            const escapedName = rawName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            const nameCond = {
              $or: [
                { 'projectName.projectName': new RegExp('^' + escapedName + '$', 'i') },
                { 'projectName.name': new RegExp('^' + escapedName + '$', 'i') },
                { 'reference.referenceName': new RegExp('^' + escapedName + '$', 'i') },
                { 'reference': new RegExp('^' + escapedName + '$', 'i') }
              ]
            };
            // Rule 180: Legacy exact-name fallback ONLY when no explicit reference._id / projectName._id exists
            if (pIds.length > 0) {
              orConditions.push({ $and: [buildMissingFieldCondition('reference._id'), buildMissingFieldCondition('projectName._id'), nameCond] });
            } else {
              orConditions.push(nameCond);
            }
          }
        }
        if (orConditions.length > 0) {
          filter['$or'] = orConditions;
        }
      }

      // Rule 204: Optional Supplier Return filters (?reason=, ?linkedPurchaseId=, ?supplierId=, ?supplierName=)
      if (req.query.reason && String(req.query.reason).trim() && req.query.reason !== 'null' && req.query.reason !== 'undefined') {
        const escReason = String(req.query.reason).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        filter.reason = new RegExp('^' + escReason + '$', 'i');
      }
      if (req.query.linkedPurchaseId && req.query.linkedPurchaseId !== 'null' && req.query.linkedPurchaseId !== 'undefined') {
        const safeLp = toSafeObjectId(req.query.linkedPurchaseId);
        const lpValues = safeLp ? [String(safeLp), safeLp] : [String(req.query.linkedPurchaseId).trim()];
        const lpCond = { $or: [{ linkedPurchaseId: { $in: lpValues } }, { 'reference._id': { $in: lpValues } }] };
        filter.$and = [...(filter.$and || []), lpCond];
      }
      if (req.query.supplierId || req.query.supplierName) {
        const supOr = [];
        if (req.query.supplierId && req.query.supplierId !== 'null' && req.query.supplierId !== 'undefined') {
          const safeSup = toSafeObjectId(req.query.supplierId);
          supOr.push({ supplierId: String(req.query.supplierId).trim() });
          if (safeSup) supOr.push({ supplierId: safeSup });
        }
        if (req.query.supplierName && req.query.supplierName !== 'null' && req.query.supplierName !== 'undefined' && String(req.query.supplierName).trim()) {
          const escSup = String(req.query.supplierName).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
          supOr.push({ supplierName: new RegExp('^' + escSup + '$', 'i') });
        }
        if (supOr.length > 0) {
          filter.$and = [...(filter.$and || []), { $or: supOr }];
        }
      }

      const result = await itemReturnSchema.find(filter).sort({ _id: -1 }).lean().exec();
      res.json({ data: result, message: "Data successfully fetched!", status: 200 });
    } catch (err) {
      return next(err);
    }
  }
);

Route.route("/itemReturn-Information").get(async (req, res) => {
  try {
    const { page = 1, limit = 100, search = '', filterField, filterValue, branchId } = req.query;
    const skip = (Number(page) - 1) * Number(limit);

    // Build the query object dynamically based on the filters
    const query = branchFilter(req);
    if (branchId && branchId !== 'ALL') query.branchId = branchId;
    if (search) {
      const tokens = search.trim().split(/\s+/).filter(Boolean).map(t => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
      const regex = tokens.length > 1 
        ? new RegExp(tokens.map(t => `(?=.*${t})`).join(''), 'i')
        : new RegExp(tokens[0] || '', 'i');
      query.$or = [
        ...(!isNaN(Number(search)) ? [{ outNumber: Number(search) }] : []),
        { description: regex },
        { reason: regex },
        { 'itemsQtyArray.itemName': regex },
        { 'itemsQtyArray.itemBrand': regex },
        { 'itemsQtyArray.itemDescription': regex },
        { 'reference.referenceName': regex },
        ...buildSearchDateConditions(['itemOutDate'], search)
      ].filter(condition => condition !== null);
    }
    if (filterField) {
      const colCond = buildColumnFilterCondition({
        filterField,
        filterOperator: req.query.filterOperator,
        filterValue,
        fieldMap: {
          outNumber: 'outNumber',
          dataField: 'itemOutDate',
          itemOutDate: 'itemOutDate',
          date: 'itemOutDate',
          reason: 'reason',
          description: 'description',
          reference: 'reference.referenceName'
        },
        dateFields: ['dataField', 'itemOutDate', 'date'],
        numericFields: ['outNumber']
      });
      mergeQueryCondition(query, colCond);
    }
    const itemI = await itemReturnSchema.find(query).sort({ _id: -1 }).allowDiskUse(true).skip(skip).limit(Number(limit)).lean();
    const totalItem = await itemReturnSchema.countDocuments(query);

    res.status(200).json({ itemI, totalItem, totalPages: Math.ceil(totalItem / Number(limit)) });
  } catch (error) {
    console.error("Error fetching itemOut-Information:", error); // Log the error for debugging
    res.status(500).json({ message: error.message });
  }
});

Route.route("/get-last-saved-itemReturn").get(async(req,res, next)=>{
  try {
    const rawBranchId = req.query.branchId;
    const branchId = Array.isArray(rawBranchId) ? rawBranchId[0] : rawBranchId;
    const query = branchId && branchId !== 'ALL' ? { branchId } : {};
    const last = await itemReturnSchema.findOne(query).sort({
    outNumber: -1
  }).exec();
    res.json(last)
  } catch (error) {
    next(error);
  }
})
// Create itemReturn
Route.route("/create-itemReturn").post(async (req, res, next) => {
  try {
    const branchId = req.body.branchId || 'HQ';
    let payload = { ...req.body, branchId };
    let linkedIpIdToSync = null;

    // Rule 204: Supplier Return validation, enrichment & atomic IP sync
    if (isSupplierReturn(payload)) {
      const rawIpId = payload.linkedPurchaseId || payload.reference?._id;
      const safeIpId = toSafeObjectId(rawIpId);
      if (!safeIpId) {
        return res.status(400).json({ message: "Please select a valid Item Purchase (IP-) for Supplier Return." });
      }
      const ipDoc = await itemPurchaseSchema.findById(safeIpId).lean();
      if (!ipDoc) {
        return res.status(404).json({ message: "Linked Item Purchase (IP-) not found." });
      }
      const existingReturnsForIp = await itemReturnSchema.find({
        reason: { $regex: /^supplier return$/i },
        $or: [
          { linkedPurchaseId: String(safeIpId) },
          { linkedPurchaseId: safeIpId },
          { 'reference._id': String(safeIpId) },
          { 'reference._id': safeIpId },
        ],
      }).lean();

      const validation = validateSupplierReturnQuantitiesPure({
        ipDoc,
        existingReturnsForIp,
        incomingItems: payload.itemsQtyArray,
      });
      if (!validation.valid) {
        return res.status(400).json({ message: validation.errors[0], errors: validation.errors });
      }

      payload = enrichSupplierReturnPayload(payload, ipDoc);
      linkedIpIdToSync = String(ipDoc._id);
    }

    let newNumber = payload.outNumber;
    if (newNumber !== undefined) {
      const existing = await itemReturnSchema.findOne({ branchId, outNumber: newNumber }).exec();
      if (existing) {
        const last = await itemReturnSchema.findOne({ branchId }).sort({ outNumber: -1 }).exec();
        newNumber = last && last.outNumber ? parseInt(last.outNumber) + 1 : 1;
        payload.outNumber = newNumber;
      }
    }

    const result = await itemReturnSchema.create(payload);
    if (linkedIpIdToSync) {
      await syncItemPurchaseReturns(linkedIpIdToSync, { itemPurchaseSchema, itemReturnSchema });
    }
    res.json({ data: result, message: "Data successfully added.", status: 200 });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(500).json({ message: "Duplicate number detected. Please refresh and try again.", error: err });
    }
    return next(err);
  }
});

Route.route("/get-itemReturn/:id").get(async (req, res, next) => {
  await itemReturnSchema
    .findById(req.params.id, req.body)
    .then((result) => {
      res.json({
        data: result,
        message: "Data successfully retrieved.",
        status: 200,
      });
    })
    .catch((err) => {
      return next(err);
    });
});

Route.route("/update-itemReturn/:id").put(async (req, res, next) => {
  try {
    const safeId = toSafeObjectId(req.params.id);
    if (!safeId) {
      return res.status(400).json({ message: "Invalid Item Return ID." });
    }
    const beforeDoc = await itemReturnSchema.findById(safeId).lean();
    let payload = { ...req.body };
    let newLinkedIpId = null;

    if (isSupplierReturn(payload)) {
      const rawIpId = payload.linkedPurchaseId || payload.reference?._id || beforeDoc?.linkedPurchaseId;
      const safeIpId = toSafeObjectId(rawIpId);
      if (!safeIpId) {
        return res.status(400).json({ message: "Please select a valid Item Purchase (IP-) for Supplier Return." });
      }
      const ipDoc = await itemPurchaseSchema.findById(safeIpId).lean();
      if (!ipDoc) {
        return res.status(404).json({ message: "Linked Item Purchase (IP-) not found." });
      }
      const existingReturnsForIp = await itemReturnSchema.find({
        reason: { $regex: /^supplier return$/i },
        $or: [
          { linkedPurchaseId: String(safeIpId) },
          { linkedPurchaseId: safeIpId },
          { 'reference._id': String(safeIpId) },
          { 'reference._id': safeIpId },
        ],
      }).lean();

      const validation = validateSupplierReturnQuantitiesPure({
        ipDoc,
        existingReturnsForIp,
        incomingItems: payload.itemsQtyArray,
        excludeReturnId: String(safeId),
      });
      if (!validation.valid) {
        return res.status(400).json({ message: validation.errors[0], errors: validation.errors });
      }
      payload = enrichSupplierReturnPayload(payload, ipDoc);
      newLinkedIpId = String(ipDoc._id);
    }

    const result = await itemReturnSchema.findByIdAndUpdate(safeId, { $set: payload }, { new: true });

    // Rule 187 / Rule 204: Sync both previous IP (if changed/unlinked) and new IP
    const prevIpId = beforeDoc && isSupplierReturn(beforeDoc)
      ? (beforeDoc.linkedPurchaseId || beforeDoc.reference?._id || null)
      : null;
    if (prevIpId && String(prevIpId) !== String(newLinkedIpId || '')) {
      await syncItemPurchaseReturns(prevIpId, { itemPurchaseSchema, itemReturnSchema });
    }
    if (newLinkedIpId) {
      await syncItemPurchaseReturns(newLinkedIpId, { itemPurchaseSchema, itemReturnSchema });
    }

    res.json({ data: result, msg: "Data successfully updated." });
  } catch (err) {
    return next(err);
  }
});

Route.route("/delete-itemReturn/:id").delete(async (req, res, next) => {
  try {
    const safeId = toSafeObjectId(req.params.id);
    if (!safeId) {
      return res.status(400).json({ message: "Invalid Item Return ID." });
    }
    const deletedDoc = await itemReturnSchema.findByIdAndRemove(safeId);
    // Rule 187 / Rule 204: Automatically roll back IP return summary & status when Supplier Return is deleted
    if (deletedDoc && isSupplierReturn(deletedDoc)) {
      const ipIdToSync = deletedDoc.linkedPurchaseId || deletedDoc.reference?._id;
      if (ipIdToSync) {
        await syncItemPurchaseReturns(ipIdToSync, { itemPurchaseSchema, itemReturnSchema });
      }
    }
    res.json({ msg: "Data successfully updated." });
  } catch (err) {
    return next(err);
  }
});

Route.route("/remove-itemReturn").delete(async (req, res, next) => {
  await itemReturnSchema
    .findByIdAndRemove(req.params.id)
    .then(() => {
      res.json({
        msg: "Data successfully updated.",
      });
    })
    .catch((err) => {
      return next(err);
    });
});

Route.route("/itemPurchase", cors(corsOptionsDelegate)).get(
  async (req, res, next) => {
    try {
      const projection = {};
      const filter = req.query.branchId && req.query.branchId !== 'ALL' ? { branchId: req.query.branchId } : {};
      if (req.query.projectId || req.query.projectName || req.query.projectNumber || req.query.purchaseIds) {
        const safeProjId = toSafeObjectId(req.query.projectId);
        const pIds = safeProjId ? [String(safeProjId), safeProjId] : [];
        const { allIds: purIds } = parseSafeIdList(req.query.purchaseIds);
        const allRefIds = [...pIds, ...purIds];
        let orConditions = [];
        if (allRefIds.length > 0) {
          orConditions.push(
            { 'projectName._id': { $in: allRefIds } },
            { 'projectName': { $in: allRefIds } },
            { 'POID': { $in: allRefIds } },
            { 'reference._id': { $in: allRefIds } },
            { 'reference': { $in: allRefIds } }
          );
        }
        const noExplicitIdGuards = allRefIds.length > 0
          ? [buildMissingFieldCondition('projectName._id'), buildMissingFieldCondition('reference._id'), buildMissingFieldCondition('POID')]
          : [];
        if (req.query.projectName) {
          const rawName = String(req.query.projectName).trim();
          if (rawName && rawName !== 'null' && rawName !== 'undefined') {
            const escapedName = rawName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            const nameCond = {
              $or: [
                { 'projectName.projectName': new RegExp('^' + escapedName + '$', 'i') },
                { 'projectName.name': new RegExp('^' + escapedName + '$', 'i') },
                { 'projectName': new RegExp('^' + escapedName + '$', 'i') }
              ]
            };
            orConditions.push(noExplicitIdGuards.length > 0 ? { $and: [...noExplicitIdGuards, nameCond] } : nameCond);
          }
        }
        const pNumRegex = buildExactProjectCodeRegex(req.query.projectNumber);
        if (pNumRegex) {
          const codeCond = {
            $or: [
              { 'description': pNumRegex },
              { 'projectName.projectName': pNumRegex },
              { 'projectName': pNumRegex }
            ]
          };
          orConditions.push(noExplicitIdGuards.length > 0 ? { $and: [...noExplicitIdGuards, codeCond] } : codeCond);
        }
        if (orConditions.length > 0) {
          filter['$or'] = orConditions;
        }
      }

        if (req.query.supplierId) {
          let objectId = null;
          try { objectId = new mongoose.Types.ObjectId(req.query.supplierId); } catch (e) {}
          let conditions = [{ manufacturerID: req.query.supplierId }, { manufacturerID: String(req.query.supplierId) }];
          if (objectId) conditions.push({ manufacturerID: objectId });
          if (req.query.supplierName && req.query.supplierName !== 'undefined' && req.query.supplierName.trim()) {
            const rawName = req.query.supplierName.trim();
            const escapedName = rawName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            conditions.push({ manufacturer: rawName });
            conditions.push({ manufacturer: new RegExp('^' + escapedName + '$', 'i') });
            conditions.push({ manufacturer: new RegExp(escapedName, 'i') });
          }
          if (req.query.shortName && req.query.shortName !== 'undefined' && req.query.shortName.trim() && req.query.shortName.trim() !== '.') {
            const rawShort = req.query.shortName.trim();
            const escapedShort = rawShort.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            conditions.push({ manufacturer: rawShort });
            conditions.push({ manufacturer: new RegExp('^' + escapedShort + '$', 'i') });
            conditions.push({ manufacturer: new RegExp(escapedShort, 'i') });
          }
          filter['$or'] = conditions;
        }


      if (req.query.itemId) {
        let objectId = null;
        try { objectId = new mongoose.Types.ObjectId(req.query.itemId); } catch (e) {}
        
        if (objectId) {
          filter['items'] = { $elemMatch: { 'itemName._id': { $in: [req.query.itemId, objectId] } } };
        } else {
          filter['items'] = { $elemMatch: { 'itemName._id': req.query.itemId } };
        }
      }

      if (req.query.targetDate) {
        const tDate = new Date(req.query.targetDate);
        const nextDate = new Date(tDate);
        nextDate.setDate(tDate.getDate() + 1);
        filter.payments = {
          $elemMatch: {
            date: { $gte: tDate, $lt: nextDate }
          }
        };
      }
      const result = await itemPurchaseSchema.find(filter, projection).sort({ _id: -1 }).allowDiskUse(true).lean();

      res.json({ data: result, message: "Data successfully fetched!", status: 200 });
    } catch (err) {
      return next(err);
    }
  }
);

Route.route("/itemPurchase-Information").get(async (req, res) => {
  try {
    const { page = 1, limit = 100, search = '', filterField, filterValue, branchId } = req.query;
    const skip = (Number(page) - 1) * Number(limit);

    // Build the query object dynamically based on the filters
    const query = branchFilter(req);
    if (branchId && branchId !== 'ALL') query.branchId = branchId;
    if (search) {
      const tokens = search.trim().split(/\s+/).filter(Boolean).map(t => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
      const regex = tokens.length > 1 
        ? new RegExp(tokens.map(t => `(?=.*${t})`).join(''), 'i')
        : new RegExp(tokens[0] || '', 'i');
      const orConditions = [
        { description: regex },
        { manufacturer: regex },
        { manufacturerNumber: regex },
        { status: regex },
        { note: regex },
        { 'items.itemName': regex },
        { 'items.itemDescription': regex },
        { 'projectName.name': regex },
        { reason: regex },
        ...buildSearchDateConditions(['itemPurchaseDate'], search)
      ];
      if (!isNaN(Number(search))) {
        orConditions.push({ itemPurchaseNumber: Number(search) });
      }
      query.$or = orConditions;
    }
    if (filterField) {
      const colCond = buildColumnFilterCondition({
        filterField,
        filterOperator: req.query.filterOperator,
        filterValue,
        fieldMap: {
          itemPurchaseNumber: 'itemPurchaseNumber',
          dataField: 'itemPurchaseDate',
          itemPurchaseDate: 'itemPurchaseDate',
          date: 'itemPurchaseDate',
          manufacturer: 'manufacturer',
          manufacturerNumber: 'manufacturerNumber',
          description: 'description',
          reason: 'reason',
          status: 'status',
          totalUSD: 'totalUSD',
          total: 'total'
        },
        dateFields: ['dataField', 'itemPurchaseDate', 'date'],
        numericFields: ['itemPurchaseNumber', 'totalUSD', 'total']
      });
      mergeQueryCondition(query, colCond);
    }
    const itemI = await itemPurchaseSchema.find(query).sort({ _id: -1 }).allowDiskUse(true).skip(skip).limit(Number(limit)).lean();
    const totalItem = await itemPurchaseSchema.countDocuments(query);

    res.status(200).json({ itemI, totalItem, totalPages: Math.ceil(totalItem / Number(limit)) });
  } catch (error) {
    console.error("Error fetching itemOut-Information:", error); // Log the error for debugging
    res.status(500).json({ message: error.message });
  }
});

Route.route("/get-last-saved-itemPurchase").get(async(req,res, next)=>{
  try {
    const rawBranchId = req.query.branchId;
    const branchId = Array.isArray(rawBranchId) ? rawBranchId[0] : rawBranchId;
    const query = branchId && branchId !== 'ALL' ? { branchId } : {};
    const last = await itemPurchaseSchema.findOne(query).sort({
    itemPurchaseNumber: -1
  }).exec();
    res.json(last)
  } catch (error) {
    next(error);
  }
})
async function sanitizeAndEnrichPurchaseItems(items) {
  if (!Array.isArray(items)) return items;
  const enriched = await Promise.all(items.map(async (it) => {
    if (!it) return it;
    let idVal = '';
    let nameVal = '';
    let descVal = it.itemDescription !== undefined ? it.itemDescription : '';

    if (it.itemName && typeof it.itemName === 'object') {
      idVal = it.itemName._id ? it.itemName._id.toString() : '';
      nameVal = it.itemName.itemName || it.itemName.name || '';
    } else if (typeof it.itemName === 'string' && it.itemName.trim() !== '') {
      if (mongoose.Types.ObjectId.isValid(it.itemName.trim())) {
        idVal = it.itemName.trim();
      } else {
        nameVal = it.itemName.trim();
      }
    }

    if (!idVal && it.itemId) {
      idVal = typeof it.itemId === 'object' && it.itemId._id ? it.itemId._id.toString() : it.itemId.toString();
    }

    if (idVal && mongoose.Types.ObjectId.isValid(idVal)) {
      if (!nameVal || nameVal.trim() === '' || nameVal === idVal) {
        try {
          const itemDoc = await itemSchema.findById(idVal).select('itemName itemDescription');
          if (itemDoc) {
            nameVal = itemDoc.itemName;
            if (!descVal && itemDoc.itemDescription) descVal = itemDoc.itemDescription;
          }
        } catch (e) {
          console.error('Error resolving item in sanitizeAndEnrichPurchaseItems:', e);
        }
      }
    } else if (nameVal && !idVal) {
      try {
        const itemDoc = await itemSchema.findOne({ itemName: nameVal }).select('_id itemName itemDescription');
        if (itemDoc) {
          idVal = itemDoc._id.toString();
          if (!descVal && itemDoc.itemDescription) descVal = itemDoc.itemDescription;
        }
      } catch (e) {
        console.error('Error resolving item by name:', e);
      }
    }

    return {
      ...it,
      itemName: {
        _id: idVal || undefined,
        itemName: nameVal ? nameVal.toUpperCase() : ''
      },
      itemDescription: descVal ? String(descVal).toUpperCase() : '',
      newDescription: it.newDescription ? String(it.newDescription).toUpperCase() : it.newDescription
    };
  }));
  return enriched;
}

// Auto-repair legacy empty item names in background
(async () => {
  try {
    const docs = await itemPurchaseSchema.find({
      'items': {
        $elemMatch: {
          $or: [
            { 'itemName.itemName': '' },
            { 'itemName.itemName': { $exists: false } },
            { 'itemName': { $type: 'string' } }
          ]
        }
      }
    });
    if (docs && docs.length > 0) {
      for (const doc of docs) {
        let modified = false;
        const newItems = await Promise.all((doc.items || []).map(async (it) => {
          let idVal = it.itemName && it.itemName._id ? it.itemName._id.toString() : (it.itemId ? it.itemId.toString() : '');
          let nameVal = it.itemName && typeof it.itemName === 'object' ? (it.itemName.itemName || '') : (typeof it.itemName === 'string' ? it.itemName : '');
          let descVal = it.itemDescription || '';

          if (idVal && (!nameVal || nameVal.trim() === '' || nameVal === idVal)) {
            const itemDoc = await itemSchema.findById(idVal).select('itemName itemDescription');
            if (itemDoc) {
              nameVal = itemDoc.itemName;
              if (!descVal && itemDoc.itemDescription) descVal = itemDoc.itemDescription;
              modified = true;
            }
          }
          return {
            ...it,
            itemName: {
              _id: idVal || undefined,
              itemName: nameVal
            },
            itemDescription: descVal ? String(descVal).toUpperCase() : '',
      newDescription: it.newDescription ? String(it.newDescription).toUpperCase() : it.newDescription
          };
        }));
        if (modified) {
          await itemPurchaseSchema.updateOne({ _id: doc._id }, { $set: { items: newItems } });
        }
      }
    }
  } catch (err) {
    console.error('[SYS] Error in autoRepairEmptyItemPurchases:', err);
  }
})();

// Auto-uppercase legacy lowercase item descriptions in itemPurchaseSchema
(async () => {
  try {
    const docs = await itemPurchaseSchema.find({
      'items.itemDescription': { $regex: /[a-z]/ }
    }).limit(1000);
    for (const doc of (docs || [])) {
      let modified = false;
      for (const it of (doc.items || [])) {
        if (typeof it.itemDescription === 'string' && /[a-z]/.test(it.itemDescription)) {
          it.itemDescription = it.itemDescription.toUpperCase();
          modified = true;
        }
        if (typeof it.newDescription === 'string' && /[a-z]/.test(it.newDescription)) {
          it.newDescription = it.newDescription.toUpperCase();
          modified = true;
        }
      }
      if (modified) {
        await itemPurchaseSchema.updateOne({ _id: doc._id }, { $set: { items: doc.items } });
      }
    }
  } catch (err) {
    console.error('[SYS] Auto-repair itemPurchase lowercase error:', err);
  }
})();

// Rule 157: Cost-vs-Selling-Price Guardrail for registered Goods & Used Items ONLY.
// Completely skips Services (`typeItem === 'Services'`) and non-registered ad-hoc lines.
async function validateGoodsPurchasePrices(items, { isUpdate = false, existingDoc = null } = {}) {
  if (!Array.isArray(items) || items.length === 0) {
    return { valid: true, violations: [] };
  }

  const existingByRowId = new Map();
  const existingByItemId = new Map();
  if (isUpdate && existingDoc && Array.isArray(existingDoc.items)) {
    for (const oldIt of existingDoc.items) {
      if (!oldIt) continue;
      if (oldIt.idRow) existingByRowId.set(String(oldIt.idRow), oldIt);
      const oldItemId = oldIt.itemName && oldIt.itemName._id ? String(oldIt.itemName._id).trim() : '';
      if (oldItemId) existingByItemId.set(oldItemId, oldIt);
    }
  }

  const idSet = new Set();
  for (const line of items) {
    const itemId = line && line.itemName && line.itemName._id ? String(line.itemName._id).trim() : '';
    if (itemId && mongoose.Types.ObjectId.isValid(itemId)) {
      idSet.add(itemId);
    }
  }
  if (idSet.size === 0) return { valid: true, violations: [] };

  const masterItems = await itemSchema.find({
    _id: { $in: Array.from(idSet).map(id => new mongoose.Types.ObjectId(id)) }
  }).select('_id itemName typeItem isUsed condition itemCostPrice itemSellingPrice').lean();

  const masterById = new Map();
  for (const m of (masterItems || [])) {
    masterById.set(String(m._id), m);
  }

  const violations = [];
  for (const line of items) {
    const itemId = line && line.itemName && line.itemName._id ? String(line.itemName._id).trim() : '';
    if (!itemId || !masterById.has(itemId)) continue;
    const masterItem = masterById.get(itemId);

    const newUnitCost = resolveNormalizedUnitCostUSD(line);
    const hasExplicitNewSelling = line.newSellingPrice !== undefined && line.newSellingPrice !== null && String(line.newSellingPrice).trim() !== '';

    if (isUpdate) {
      const oldLine = (line.idRow && existingByRowId.get(String(line.idRow))) || existingByItemId.get(itemId);
      const oldUnitCost = oldLine ? resolveNormalizedUnitCostUSD(oldLine) : 0;
      // Preserve Rule 150: do not block unrelated payment/status/note edits when line unit cost did not change
      if (oldLine && !hasExplicitNewSelling && Math.abs(newUnitCost - oldUnitCost) < 0.0001) {
        continue;
      }
    }

    const result = evaluatePurchaseLinePriceGuard(line, masterItem);
    if (result.guarded && result.blocked) {
      violations.push({
        itemId,
        itemName: result.itemName,
        unitCost: result.unitCost,
        sellingPrice: result.sellingPrice,
        suggestedSellingPrice: result.suggestedSellingPrice,
        message: result.message
      });
    }
  }

  return { valid: violations.length === 0, violations };
}

// Rule 150 & Rule 157: Safe master itemCostPrice (& optional atomic itemSellingPrice) synchronization
// for Goods / Used Items ONLY.
// - Never overwrites itemCostPrice on `Services` (`typeItem === 'Services'`).
// - On PUT /update-itemPurchase/:id, skips cost sync completely when no line's unit cost changed
//   (e.g. recording a supplier payment in `payments[]` or updating status/notes), and only updates
//   master cost when the edited IP is the latest Item Purchase for that item.
async function syncGoodsMasterCostFromPurchase(items, { isUpdate = false, existingDoc = null, currentIpId = null } = {}) {
  if (!Array.isArray(items) || items.length === 0) return;

  const existingByRowId = new Map();
  const existingByItemId = new Map();
  if (isUpdate && existingDoc && Array.isArray(existingDoc.items)) {
    for (const oldIt of existingDoc.items) {
      if (!oldIt) continue;
      if (oldIt.idRow) existingByRowId.set(String(oldIt.idRow), oldIt);
      const oldItemId = oldIt.itemName && oldIt.itemName._id ? String(oldIt.itemName._id) : '';
      if (oldItemId) existingByItemId.set(oldItemId, oldIt);
    }
  }

  const candidates = [];
  for (const purchaseItem of items) {
    if (!purchaseItem || !purchaseItem.itemName || !purchaseItem.itemName._id) continue;
    const itemId = String(purchaseItem.itemName._id).trim();
    if (!mongoose.Types.ObjectId.isValid(itemId)) continue;
    const newRate = resolveNormalizedUnitCostUSD(purchaseItem);
    const rawNewSelling = (purchaseItem.newSellingPrice !== undefined && purchaseItem.newSellingPrice !== null && String(purchaseItem.newSellingPrice).trim() !== '')
      ? parseFloat(purchaseItem.newSellingPrice)
      : null;
    const validNewSelling = (Number.isFinite(rawNewSelling) && rawNewSelling > newRate && newRate > 0)
      ? Math.round(rawNewSelling * 100) / 100
      : null;

    if (!Number.isFinite(newRate) || newRate <= 0) continue;

    if (isUpdate && validNewSelling === null) {
      const oldLine = (purchaseItem.idRow && existingByRowId.get(String(purchaseItem.idRow)))
        || existingByItemId.get(itemId);
      const oldRate = oldLine ? resolveNormalizedUnitCostUSD(oldLine) : 0;
      // Skip if rate did not actually change (e.g. payment recorded or status/note edited)
      if (oldLine && Math.abs(newRate - oldRate) < 0.0001) continue;
    }

    candidates.push({ itemId, newRate, validNewSelling });
  }

  if (candidates.length === 0) return;

  const uniqueIds = [...new Set(candidates.map(c => c.itemId))];
  const masterItems = await itemSchema.find({
    _id: { $in: uniqueIds.map(id => new mongoose.Types.ObjectId(id)) }
  }).select('_id typeItem').lean();

  const goodsIdSet = new Set();
  for (const m of (masterItems || [])) {
    const t = String(m?.typeItem || '').trim().toLowerCase();
    if (t !== 'services' && t !== 'service') {
      goodsIdSet.add(String(m._id));
    }
  }

  for (const { itemId, newRate, validNewSelling } of candidates) {
    if (!goodsIdSet.has(itemId)) continue; // Protect Services items

    if (isUpdate && currentIpId && validNewSelling === null) {
      // Only update master cost if this IP is the latest purchase for this Goods item
      const idObj = new mongoose.Types.ObjectId(itemId);
      const latestIp = await itemPurchaseSchema.findOne({
        $or: [
          { 'items.itemName._id': itemId },
          { 'items.itemName._id': idObj }
        ]
      }).sort({ itemPurchaseDate: -1, _id: -1 }).select('_id').lean();
      if (latestIp && String(latestIp._id) !== String(currentIpId)) {
        continue;
      }
    }

    const setFields = { itemCostPrice: newRate };
    if (validNewSelling !== null) {
      setFields.itemSellingPrice = validNewSelling;
    }
    await itemSchema.updateOne({ _id: itemId }, { $set: setFields });
  }
}

// Create itemPurchase
Route.route("/create-itemPurchase").post(async (req, res, next) => {
  const { itemPurchaseDate,POID,itemPurchaseNumber,
    manufacturer,manufacturerNumber,manufacturerID,status,
    description,note,
  Create,totalUSD,total,totalFC,items,reason,projectName} = req.body
   try {
    const branchId = req.body.branchId || req.query.branchId;
    
      const matchStage = branchId ? { branchId } : {};
      const aggResult = await itemPurchaseSchema.aggregate([
        { $match: matchStage },
        { $group: { _id: null, maxNum: { $max: '$itemPurchaseNumber' } } }
      ]);
      const maxNum = aggResult.length > 0 ? (aggResult[0].maxNum || 0) : 0;
      const finalNumber = (itemPurchaseNumber && itemPurchaseNumber > maxNum) ? itemPurchaseNumber : maxNum + 1;
      req.body.itemPurchaseNumber = finalNumber;

    // Rule 160: Server-side PO -> Item Purchase duplicate-conversion lock & partial receipt tracking
    const poIdRaw = req.body.POID ? String(req.body.POID).trim() : '';
    const hasValidPoId = poIdRaw && mongoose.Types.ObjectId.isValid(poIdRaw);
    let sourcePo = null;
    if (hasValidPoId) {
      sourcePo = await purchaseOrderSchema.findById(poIdRaw).lean();
      if (sourcePo && sourcePo.Converted === true) {
        return res.status(409).json({
          code: 'ALREADY_CONVERTED',
          message: `Purchase Order ${sourcePo.outNumber ? 'PO-' + sourcePo.outNumber : ''} has already been fully converted to an Item Purchase.`
        });
      }
    }

    if (Array.isArray(items)) {
      req.body.items = await sanitizeAndEnrichPurchaseItems(items);
      const priceCheck = await validateGoodsPurchasePrices(req.body.items, { isUpdate: false });
      if (!priceCheck.valid) {
        return res.status(400).json({
          status: 400,
          code: 'COST_EXCEEDS_SELLING_PRICE',
          message: priceCheck.violations[0].message,
          violations: priceCheck.violations
        });
      }
    }
    if (req.body.totalUSD !== undefined) req.body.totalUSD = Number(req.body.totalUSD || 0);
    if (req.body.total !== undefined) req.body.total = Number(req.body.total || 0);
    const ipPayState = computeItemPurchasePaymentState(req.body);
    req.body.status = ipPayState.status;
    req.body.isPaid = ipPayState.isPaid;

    const createdIp = await itemPurchaseSchema.create(req.body);
    // Sync master cost only AFTER IP create succeeds
    if (Array.isArray(req.body.items)) {
      await syncGoodsMasterCostFromPurchase(req.body.items, { isUpdate: false }).catch((e) => {
        console.error('[syncGoodsMasterCostFromPurchase] non-fatal:', e.message);
      });
    }

    // Atomically update linked Purchase Order (supports partial receipts vs full conversion)
    if (hasValidPoId && sourcePo && createdIp && createdIp._id) {
      try {
        const allLinkedIps = await itemPurchaseSchema.find({ POID: { $in: [poIdRaw, new mongoose.Types.ObjectId(poIdRaw)] } }).select('items itemPurchaseNumber').lean();
        const receivedByItem = new Map();
        for (const ip of (allLinkedIps || [])) {
          for (const ln of (ip.items || [])) {
            const k = (ln.itemName && ln.itemName._id) ? String(ln.itemName._id) : String(ln.itemDescription || '').trim().toUpperCase();
            if (k) receivedByItem.set(k, (receivedByItem.get(k) || 0) + (parseFloat(ln.itemQty) || 0));
          }
        }
        const poLines = Array.isArray(sourcePo.itemsQtyArray) ? sourcePo.itemsQtyArray : [];
        let fullyReceived = poLines.length > 0;
        for (const pl of poLines) {
          const ordered = parseFloat(pl.itemQty || pl.qty || pl.newItemOut || 0);
          if (ordered <= 0) continue;
          const k = (pl.itemName && pl.itemName._id) ? String(pl.itemName._id) : String(pl.itemDescription || '').trim().toUpperCase();
          const got = receivedByItem.get(k) || 0;
          if (got + 0.0001 < ordered) {
            fullyReceived = false;
            break;
          }
        }
        await purchaseOrderSchema.findByIdAndUpdate(poIdRaw, {
          $set: {
            Converted: fullyReceived,
            status: fullyReceived ? 'Converted' : 'Partially-Received',
            IpRelated: { id: String(createdIp._id), number: createdIp.itemPurchaseNumber }
          }
        });
      } catch (poSyncErr) {
        console.error('[PO->IP sync] non-fatal:', poSyncErr.message);
      }
    }

    res.json({ data: createdIp, message: "Data successfully added.", status: 200 });



   } catch (error) {
    next(error);
   }

});

Route.route("/get-itemPurchase/:id").get(async (req, res, next) => {
  try {
    const result = await itemPurchaseSchema.findById(req.params.id);
    if (!result) {
      return res.status(404).json({ message: "Item Purchase not found", status: 404 });
    }
    const doc = result.toObject();
    if (Array.isArray(doc.items)) {
      doc.items = await sanitizeAndEnrichPurchaseItems(doc.items);
    }
    res.json({
      data: doc,
      message: "Data successfully retrieved.",
      status: 200,
    });
  } catch (err) {
    return next(err);
  }
});

Route.route("/update-itemPurchase/:id").put(async (req, res, next) => {
  const {items} = req.body
  try {
    const existingDoc = await itemPurchaseSchema.findById(req.params.id).lean();
    const updatePayload = { ...req.body };
    delete updatePayload._id;
    delete updatePayload.__v;
    if (Array.isArray(items)){
      updatePayload.items = await sanitizeAndEnrichPurchaseItems(items);
      const priceCheck = await validateGoodsPurchasePrices(updatePayload.items, {
        isUpdate: true,
        existingDoc
      });
      if (!priceCheck.valid) {
        return res.status(400).json({
          status: 400,
          code: 'COST_EXCEEDS_SELLING_PRICE',
          message: priceCheck.violations[0].message,
          violations: priceCheck.violations
        });
      }
      await syncGoodsMasterCostFromPurchase(updatePayload.items, {
        isUpdate: true,
        existingDoc,
        currentIpId: req.params.id
      });
    }
    if (updatePayload.totalUSD !== undefined) updatePayload.totalUSD = Number(updatePayload.totalUSD || 0);
    if (updatePayload.total !== undefined) updatePayload.total = Number(updatePayload.total || 0);
    // Sync linked BANK FEES expenses for supplier payments[] (Phase 2, Rule 154)
    if (Array.isArray(updatePayload.payments)) {
      const prevPayments = Array.isArray(existingDoc?.payments) ? existingDoc.payments : [];
      const nextIds = new Set(updatePayload.payments.map((p) => String(p?.id || p?._id || '')));
      for (const oldPmt of prevPayments) {
        const oid = String(oldPmt?.id || oldPmt?._id || '');
        if (oldPmt?.linkedFeeExpenseId && (!oid || !nextIds.has(oid))) {
          await deleteLinkedBankFeeExpense(oldPmt.linkedFeeExpenseId);
        }
      }
      const ipNumStr = `IP-${String(existingDoc?.itemPurchaseNumber || updatePayload.itemPurchaseNumber || '').padStart(5, '0')}`;
      const branchIdVal = existingDoc?.branchId || updatePayload.branchId || 'HQ';
      for (let i = 0; i < updatePayload.payments.length; i++) {
        const pmt = updatePayload.payments[i];
        const feeUSD = Number(pmt?.bankFeeUSD || 0);
        const feeFC = Number(pmt?.bankFeeFC || 0);
        if (feeUSD > 0 || feeFC > 0 || pmt?.linkedFeeExpenseId) {
          const feeExpId = await syncLinkedBankFeeExpense({
            sourceType: 'itemPurchase',
            sourceId: req.params.id,
            sourceNumber: ipNumStr,
            date: pmt.date || new Date(),
            branchId: branchIdVal,
            accountId: pmt.bankAccountId || '',
            accountName: pmt.bankAccountName || '',
            feeUSD,
            feeFC,
            rate: pmt.rate || 2300,
            direction: 'withdrawal',
            actorName: req.user?.employeeName || 'Admin',
            existingExpenseId: pmt.linkedFeeExpenseId || null,
          }).catch((e) => { console.error('[bankFee] update-itemPurchase sync error:', e.message); return pmt.linkedFeeExpenseId || null; });
          updatePayload.payments[i] = { ...pmt, linkedFeeExpenseId: feeExpId || '' };
        }
      }
    }

    const mergedDoc = existingDoc ? { ...existingDoc, ...updatePayload } : updatePayload;
    const ipPayState = computeItemPurchasePaymentState(mergedDoc);
    updatePayload.status = ipPayState.status;
    updatePayload.isPaid = ipPayState.isPaid;

    await itemPurchaseSchema
    .findByIdAndUpdate(req.params.id, {
      $set: updatePayload,
    }, { new: true })
    .then((result) => {
      res.json({
        data: result,
        msg: "Data successfully updated.",
      });
    })
    .catch((err) => {
      return next(err);
    });
  } catch (error) {
    return next(error);
  }

});

Route.route("/delete-itemPurchase/:id").post(deleteItemPurchaseHandler).delete(deleteItemPurchaseHandler);

Route.route("/delete-itemPurchase").post(deleteItemPurchaseHandler).delete(deleteItemPurchaseHandler);

Route.route("/remove-itemPurchase").delete(async (req, res, next) => {
  await itemPurchaseSchema
    .findByIdAndRemove(req.params.id)
    .then(() => {
      res.json({
        msg: "Data successfully updated.",
      });
    })
    .catch((err) => {
      return next(err);
    });
});

Route.route('/upload-image-item/:id').put(upload.single('image'), async (req, res, next)=> {
  const contentType = req.file.mimetype
  const data = req.file.buffer
    await itemSchema
    .findByIdAndUpdate(req.params.id,{
      $set:{'contentType':contentType,'data':data},
    })
    .then(() => {
      res.json({
        msg: "Data successfully updated.",
      });
    })
    .catch((err) => {
      return next(err);
    });
});

Route.route("/itemOut-Information").get(async (req, res) => {
  try {
    const { page = 1, limit = 100, search = '', filterField, filterValue } = req.query;
    const skip = (Number(page) - 1) * Number(limit);

    // Build the query object dynamically based on the filters
    const query = branchFilter(req);
    if (search) {
      const tokens = search.trim().split(/\s+/).filter(Boolean).map(t => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
      const regex = tokens.length > 1 
        ? new RegExp(tokens.map(t => `(?=.*${t})`).join(''), 'i')
        : new RegExp(tokens[0] || '', 'i');
      query.$or = [
        ...(!isNaN(Number(search)) ? [{ outNumber: Number(search) }] : []),
        { description: regex },
        { reason: regex },
        { 'itemsQtyArray.itemName': regex },
        { 'itemsQtyArray.itemBrand': regex },
        { 'itemsQtyArray.itemDescription': regex },
        { 'reference.referenceName': regex },
        ...buildSearchDateConditions(['itemOutDate'], search)
      ].filter(condition => condition !== null);
    }
    if (filterField) {
      const colCond = buildColumnFilterCondition({
        filterField,
        filterOperator: req.query.filterOperator,
        filterValue,
        fieldMap: {
          outNumber: 'outNumber',
          dataField: 'itemOutDate',
          itemOutDate: 'itemOutDate',
          date: 'itemOutDate',
          reason: 'reason',
          description: 'description',
          reference: 'reference.referenceName'
        },
        dateFields: ['dataField', 'itemOutDate', 'date'],
        numericFields: ['outNumber']
      });
      mergeQueryCondition(query, colCond);
    }
    const itemI = await itemOutSchema.find(query).sort({ _id: -1 }).skip(skip).limit(Number(limit)).lean();
    const totalItem = await itemOutSchema.countDocuments(query);

    res.status(200).json({ itemI, totalItem, totalPages: Math.ceil(totalItem / Number(limit)) });
  } catch (error) {
    console.error("Error fetching itemOut-Information:", error); // Log the error for debugging
    res.status(500).json({ message: error.message });
  }
});


async function deleteItemPurchaseHandler(req, res, next) {
  try {
    const id = req.body.id || req.params.id;
    const existingIp = await itemPurchaseSchema.findById(id).lean();
    if (existingIp && Array.isArray(existingIp.payments)) {
      for (const pmt of existingIp.payments) {
        if (pmt && pmt.linkedFeeExpenseId) {
          await deleteLinkedBankFeeExpense(pmt.linkedFeeExpenseId);
        }
      }
    }
    await itemPurchaseSchema.findByIdAndRemove(id);

    // Rule 160: Roll back Purchase Order conversion status when linked Item Purchase is deleted
    if (existingIp && existingIp.POID && mongoose.Types.ObjectId.isValid(String(existingIp.POID))) {
      const poIdStr = String(existingIp.POID);
      const remainingIps = await itemPurchaseSchema.find({ POID: { $in: [poIdStr, new mongoose.Types.ObjectId(poIdStr)] } }).select('_id itemPurchaseNumber').lean();
      if (!remainingIps || remainingIps.length === 0) {
        await purchaseOrderSchema.findByIdAndUpdate(poIdStr, {
          $set: { Converted: false, status: 'Open', IpRelated: null }
        }).catch(() => {});
      } else {
        const lastIp = remainingIps[remainingIps.length - 1];
        await purchaseOrderSchema.findByIdAndUpdate(poIdStr, {
          $set: { Converted: false, status: 'Partially-Received', IpRelated: { id: String(lastIp._id), number: lastIp.itemPurchaseNumber } }
        }).catch(() => {});
      }
    }

    res.json({ msg: "Data successfully updated." });
  } catch (err) {
    return next(err);
  }
};

// --- ITEM TRANSFER BETWEEN BRANCHES ---
Route.route("/transfer-item").post(cors(corsOptionsDelegate), async (req, res, next) => {
  try {
    const { itemId, quantity, toBranchId, fromBranchId, userId, userName, reason } = req.body;
    const transferQty = parseFloat(quantity);

    if (!itemId || !toBranchId || !fromBranchId || isNaN(transferQty) || transferQty <= 0) {
      return res.status(400).json({ error: "Invalid transfer parameters. Quantity must be > 0." });
    }

    if (fromBranchId === toBranchId) {
      return res.status(400).json({ error: "Source and destination branches cannot be the same." });
    }

    if (!isMasterOrCEO(req.user)) {
      const userBranch = String(req.user?.branchId || '').trim();
      const userBranches = Array.isArray(req.user?.branches) ? req.user.branches.map(b => String(b).trim()) : [];
      if (userBranch && userBranch !== 'ALL' && fromBranchId !== userBranch && !userBranches.includes(fromBranchId)) {
        return res.status(403).json({ error: "Forbidden: cannot transfer stock from an unauthorized branch." });
      }
    }

    // 1. Find source item
    const sourceItem = await itemSchema.findById(itemId);
    if (!sourceItem) {
      return res.status(404).json({ error: "Source item not found." });
    }
    if (String(sourceItem.branchId || 'HQ') !== String(fromBranchId)) {
      return res.status(400).json({ error: "Source item does not belong to the specified fromBranchId." });
    }

    if (parseFloat(sourceItem.itemQuantity || 0) < transferQty) {
      return res.status(400).json({ 
        error: `Insufficient stock in branch ${fromBranchId}. Available: ${sourceItem.itemQuantity || 0}, requested: ${transferQty}.` 
      });
    }

    // 2. Find or create destination item in toBranchId
    const escapedName = sourceItem.itemName.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    let destQuery = {
      branchId: toBranchId,
      itemName: new RegExp('^' + escapedName + '$', 'i')
    };

    let destinationItem = await itemSchema.findOne(destQuery);
    if (!destinationItem) {
      // Clone item definition into destination branch
      destinationItem = new itemSchema({
        typeItem: sourceItem.typeItem || 'Goods',
        itemName: sourceItem.itemName,
        itemCategory: sourceItem.itemCategory || '',
        itemBrand: sourceItem.itemBrand || '',
        itemStore: sourceItem.itemStore || '',
        itemUnit: sourceItem.itemUnit || '',
        unit: sourceItem.unit || 'PCS',
        itemDimension: sourceItem.itemDimension || '',
        itemWeight: sourceItem.itemWeight || '',
        itemManufacturer: sourceItem.itemManufacturer || '',
        itemSellingPrice: sourceItem.itemSellingPrice || 0,
        itemCostPrice: sourceItem.itemCostPrice || 0,
        itemDescription: sourceItem.itemDescription || '',
        itemUpc: sourceItem.itemUpc || {},
        stockOnHand: 0,
        stockAvailable: 0,
        itemQuantity: 0,
        data: sourceItem.data,
        contentType: sourceItem.contentType,
        branchId: toBranchId
      });
      try {
        await destinationItem.save();
      } catch (saveErr) {
        if (saveErr.code === 11000) {
          try {
            await mongoose.connection.db.collection('item').dropIndex('itemName_1');
            console.log('Dynamically dropped legacy itemName_1 index');
          } catch (e) {}
          await destinationItem.save();
        } else {
          throw saveErr;
        }
      }
    }

    // 3. Create transfer record
    const transferRecord = new itemTransferHistorySchema({
      itemId: sourceItem._id,
      toItemId: destinationItem._id,
      itemName: sourceItem.itemName,
      fromBranchId,
      toBranchId,
      quantity: transferQty,
      userId: userId || 'User',
      userName: userName || 'User',
      reason: reason || '',
      date: new Date(),
      branchId: fromBranchId
    });
    await transferRecord.save();

    // 4. Recalculate stock specifically for transferred source and destination items
    await calculateQuantity(fromBranchId, [String(sourceItem._id)]);
    await calculateQuantity(toBranchId, [String(destinationItem._id)]);

    res.status(200).json({
      message: `Successfully transferred ${transferQty} ${sourceItem.itemName} from ${fromBranchId} to ${toBranchId}.`,
      data: transferRecord,
      status: 200
    });
  } catch (error) {
    console.error("Error in transfer-item:", error);
    res.status(500).json({ error: error.message || "Failed to transfer item." });
  }
});

Route.route("/itemTransferHistory").get(cors(corsOptionsDelegate), async (req, res, next) => {
  try {
    const { itemId, branchId, itemName } = req.query;
    let query = {};
    const orConditions = [];

    let targetItemName = itemName;
    if (itemId && !targetItemName) {
      try {
        const itemDoc = await itemSchema.findById(itemId).lean();
        if (itemDoc && itemDoc.itemName) {
          targetItemName = itemDoc.itemName;
        }
      } catch (e) {}
    }

    if (itemId) {
      const isValid = mongoose.Types.ObjectId.isValid(itemId);
      const objId = isValid ? new mongoose.Types.ObjectId(itemId) : null;
      if (objId) {
        orConditions.push({ itemId: objId });
        orConditions.push({ toItemId: objId });
      }
      orConditions.push({ itemId: String(itemId) });
      orConditions.push({ toItemId: String(itemId) });
    }

    if (targetItemName) {
      const escapedName = targetItemName.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const nameRegex = new RegExp('^' + escapedName + '$', 'i');
      if (branchId && branchId !== 'ALL') {
        orConditions.push({ itemName: nameRegex, fromBranchId: branchId });
        orConditions.push({ itemName: nameRegex, toBranchId: branchId });
      } else {
        orConditions.push({ itemName: nameRegex });
      }
    }

    if (orConditions.length > 0) {
      query.$or = orConditions;
    } else if (branchId && branchId !== 'ALL') {
      query.$or = [
        { fromBranchId: branchId },
        { toBranchId: branchId },
        { branchId: branchId }
      ];
    }
    const result = await itemTransferHistorySchema.find(query).sort({ date: -1, _id: -1 }).lean().exec();
    res.json({
      data: result,
      message: "Data successfully fetched!",
      status: 200
    });
  } catch (err) {
    return next(err);
  }
});

module.exports = Route;
