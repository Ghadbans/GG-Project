const express = require('express');
const router = express.Router();
const path = require('path');
const fs = require('fs');
const { execFile } = require('child_process');
const axios = require('axios');
const InvoiceWhatsAppTemplate = require('../model/invoiceWhatsAppTemplateSchema');
const InvoiceWhatsAppHistory = require('../model/invoiceWhatsAppHistorySchema');
const GrantAccess = require('../model/grantAccessSchema');
const cloudWhatsAppService = require('../services/cloudWhatsAppService');

async function verifyWhatsAppAccess(req, res, next) {
  try {
    const uName = String(req.user?.employeeName || req.user?.userName || req.body?.sentBy || '').trim();
    if (uName === 'GG') return next();
    const uid = String(req.user?.userId || req.user?.id || '').trim();
    if (!uid && !uName) {
      return res.status(403).json({ success: false, error: 'Permission denied. WhatsApp Dispatch is restricted in Grant Access.' });
    }
    const orQuery = [];
    if (uid) orQuery.push({ userID: uid });
    if (uName) orQuery.push({ employeeName: uName });
    const grant = await GrantAccess.findOne({ $or: orQuery }).sort({ _id: -1 }).lean();
    if (grant && grant.whatsappInvoice === true) {
      return next();
    }
    return res.status(403).json({ success: false, error: 'Permission denied. WhatsApp Dispatch is restricted in Grant Access.' });
  } catch (err) {
    return res.status(500).json({ success: false, error: 'Permission check failed: ' + err.message });
  }
}

const AGENT_DIR = 'C:\\Users\\GG\\fb-whatsapp-agent';
const AGENT_SCRIPT = path.join(AGENT_DIR, 'agent.js');
const AGENT_DAEMON_URL = 'http://127.0.0.1:5055';

// 1. Get WhatsApp Invoice Message Template
router.get('/template', async (req, res) => {
  try {
    let doc = await InvoiceWhatsAppTemplate.findOne({ key: 'invoice_whatsapp_message' }).lean();
    if (!doc) {
      doc = await InvoiceWhatsAppTemplate.create({
        key: 'invoice_whatsapp_message',
        templateMessage: InvoiceWhatsAppTemplate.DEFAULT_INVOICE_WHATSAPP_MESSAGE,
        updatedBy: 'System'
      });
    }
    return res.json({
      success: true,
      templateMessage: doc.templateMessage || InvoiceWhatsAppTemplate.DEFAULT_INVOICE_WHATSAPP_MESSAGE
    });
  } catch (err) {
    console.error('[InvoiceWhatsApp] Error getting template:', err);
    return res.status(500).json({
      success: false,
      error: err.message,
      templateMessage: InvoiceWhatsAppTemplate.DEFAULT_INVOICE_WHATSAPP_MESSAGE
    });
  }
});

// 2. Save / Update WhatsApp Invoice Message Template
router.post('/template', verifyWhatsAppAccess, async (req, res) => {
  try {
    const { templateMessage, updatedBy } = req.body;
    if (!templateMessage || !templateMessage.trim()) {
      return res.status(400).json({ success: false, error: 'Template message cannot be empty' });
    }
    const doc = await InvoiceWhatsAppTemplate.findOneAndUpdate(
      { key: 'invoice_whatsapp_message' },
      {
        $set: {
          templateMessage: templateMessage.trim(),
          updatedBy: updatedBy || 'GG'
        }
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
    return res.json({ success: true, message: 'Template saved successfully', data: doc });
  } catch (err) {
    console.error('[InvoiceWhatsApp] Error saving template:', err);
    return res.status(500).json({ success: false, error: err.message });
  }
});

// 2.5 Get Sent Invoices History (3-Month Rolling Retention via MongoDB TTL)
router.get('/history', verifyWhatsAppAccess, async (req, res) => {
  try {
    const history = await InvoiceWhatsAppHistory.find().sort({ sentAt: -1 }).limit(500).lean();
    return res.json({ success: true, history: history || [] });
  } catch (err) {
    console.error('[InvoiceWhatsApp] Error fetching history:', err);
    return res.status(500).json({ success: false, error: err.message, history: [] });
  }
});

// 2.6 Record Sent Invoices History
router.post('/record-history', verifyWhatsAppAccess, async (req, res) => {
  try {
    const { records = [], sentBy = 'GG' } = req.body;
    if (!Array.isArray(records) || records.length === 0) {
      return res.json({ success: true, count: 0 });
    }
    const docs = records.map(r => ({
      invoiceId: String(r.invoiceId || r._id || ''),
      invoiceNumber: Number(r.invoiceNumber || 0),
      customerName: String(r.customerName || ''),
      phone: String(r.phone || ''),
      amount: Number(r.amount || 0),
      caption: String(r.caption || ''),
      status: String(r.status || 'sent'),
      sentBy: String(sentBy || 'GG'),
      sentAt: new Date()
    }));
    await InvoiceWhatsAppHistory.insertMany(docs);
    return res.json({ success: true, count: docs.length });
  } catch (err) {
    console.error('[InvoiceWhatsApp] Error recording history:', err);
    return res.status(500).json({ success: false, error: err.message });
  }
});

// 2.7 Delete Invoices History Item
router.delete('/history/:id', verifyWhatsAppAccess, async (req, res) => {
  try {
    const { id } = req.params;
    await InvoiceWhatsAppHistory.findByIdAndDelete(id);
    return res.json({ success: true, id });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message });
  }
});

// 2.8 Get Cloud WhatsApp Connection Status
router.get('/cloud-status', (req, res) => {
  try {
    const status = cloudWhatsAppService.getCloudWhatsAppStatus();
    return res.json({ success: true, ...status });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message });
  }
});

// 2.9 Disconnect Cloud WhatsApp Session
router.post('/cloud-disconnect', verifyWhatsAppAccess, async (req, res) => {
  try {
    const result = await cloudWhatsAppService.disconnectCloudWhatsApp();
    return res.json(result);
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message });
  }
});

// 2.10 Reconnect / Reinitialize Cloud WhatsApp
router.post('/cloud-reconnect', verifyWhatsAppAccess, async (req, res) => {
  try {
    await cloudWhatsAppService.initCloudWhatsApp();
    const status = cloudWhatsAppService.getCloudWhatsAppStatus();
    return res.json({ success: true, ...status });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message });
  }
});

// 3. Dispatch Selected SENT Invoices via WhatsApp
router.post('/send', verifyWhatsAppAccess, async (req, res) => {
  try {
    const { invoices, templateMessage, phoneOverrides = {} } = req.body;
    if (!Array.isArray(invoices) || invoices.length === 0) {
      return res.status(400).json({ success: false, error: 'No invoices selected for dispatch' });
    }

    // Safety Filter: Strictly enforce that only invoices in SENT, PARTIALLY-PAID, or FREE OF CHARGE status can be dispatched
    const validInvoices = invoices.filter(inv => {
      const st = String(inv.status || '').toUpperCase().trim();
      return st === 'SENT' || st === 'PARTIALLY-PAID' || st === 'PARTIALLY PAID' || st === 'PARTIALLY_PAID' || st === 'FREE OF CHARGE' || st === 'FREE-OF-CHARGE';
    });

    if (validInvoices.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'Only invoices with status SENT, PARTIALLY-PAID, or FREE OF CHARGE can be dispatched via WhatsApp.'
      });
    }

    // Rule 194: Hydrate authoritative includeLetter / attachedLetter from DB when missing on client payload
    try {
      const invoiceSchema = require('../model/invoiceSchema');
      const { isValidObjectId } = require('../utils/objectIdUtils');
      const idsToHydrate = validInvoices
        .map((inv) => String(inv._id || inv.id || '').trim())
        .filter((id) => isValidObjectId(id));
      if (idsToHydrate.length > 0) {
        const dbDocs = await invoiceSchema
          .find({ _id: { $in: idsToHydrate } })
          .select('includeLetter attachedLetter')
          .lean();
        const dbMap = new Map(dbDocs.map((d) => [String(d._id), d]));
        for (const inv of validInvoices) {
          const dbDoc = dbMap.get(String(inv._id || inv.id || '').trim());
          if (dbDoc) {
            if (inv.includeLetter === undefined) inv.includeLetter = Boolean(dbDoc.includeLetter);
            if (!inv.attachedLetter && dbDoc.attachedLetter) inv.attachedLetter = dbDoc.attachedLetter;
          }
        }
      }
    } catch (hydrateErr) {
      console.warn('[InvoiceWhatsApp] Cover letter hydration warning:', hydrateErr.message);
    }

    const payload = {
      invoices: validInvoices,
      templateMessage: (templateMessage || InvoiceWhatsAppTemplate.DEFAULT_INVOICE_WHATSAPP_MESSAGE).trim(),
      phoneOverrides
    };

    // Strategy 1: Railway 24/7 Cloud WhatsApp Master (Baileys singleton)
    const cloudStatus = cloudWhatsAppService.getCloudWhatsAppStatus();
    if (cloudStatus.isReady) {
      console.log('[InvoiceWhatsApp] Dispatching via Railway Cloud WhatsApp Master (Baileys)...');
      try {
        const cloudResult = await cloudWhatsAppService.dispatchInvoicesCloud({
          invoices: validInvoices,
          templateMessage: payload.templateMessage,
          phoneOverrides,
          sentBy: req.body.sentBy || 'GG'
        });

        // Record history in MongoDB for all sent items
        if (cloudResult && Array.isArray(cloudResult.details)) {
          const sentEntries = cloudResult.details
            .filter(d => d.status === 'sent')
            .map(d => ({
              invoiceId: String(d.invoiceId || ''),
              invoiceNumber: Number(d.invoiceNumber || 0),
              customerName: String(d.clientName || ''),
              phone: String(d.phone || ''),
              amount: Number(d.amount || 0),
              sentBy: String(req.body.sentBy || 'GG'),
              status: 'sent',
              sentAt: new Date()
            }));
          if (sentEntries.length > 0) {
            InvoiceWhatsAppHistory.insertMany(sentEntries).catch(err => {
              console.warn('[InvoiceWhatsApp] History logging warning:', err.message);
            });
          }
        }

        const sentCount = Number(cloudResult.sent || 0);
        const failedCount = Number(cloudResult.failed || 0);
        const totalCount = Number(cloudResult.total || validInvoices.length);

        return res.json({
          success: cloudResult.success,
          total: totalCount,
          sent: sentCount,
          failed: failedCount,
          details: cloudResult.details || [],
          report: {
            total: totalCount,
            sent: sentCount,
            failed: failedCount,
            details: cloudResult.details || []
          }
        });
      } catch (cloudErr) {
        console.error('[InvoiceWhatsApp] Cloud dispatch error:', cloudErr);
      }
    }

    // Strategy 2: Local HTTP Daemon fallback (if running on user workstation)
    try {
      const daemonCheck = await axios.get(`${AGENT_DAEMON_URL}/status`, { timeout: 1500 });
      if (daemonCheck.status === 200) {
        console.log('[InvoiceWhatsApp] Forwarding to active HTTP daemon at:', AGENT_DAEMON_URL);
        const daemonRes = await axios.post(`${AGENT_DAEMON_URL}/send-invoices`, payload, {
          timeout: 300000 // 5 minute timeout for batch dispatches
        });
        if (daemonRes.data && Array.isArray(daemonRes.data.details)) {
          const sentEntries = daemonRes.data.details
            .filter(d => d.status === 'sent')
            .map(d => ({
              invoiceId: String(d.invoiceId || ''),
              invoiceNumber: Number(d.invoiceNumber || 0),
              customerName: String(d.clientName || ''),
              phone: String(d.phone || ''),
              amount: Number(d.amount || 0),
              sentBy: String(req.body.sentBy || 'GG'),
              status: 'sent',
              sentAt: new Date()
            }));
          if (sentEntries.length > 0) {
            InvoiceWhatsAppHistory.insertMany(sentEntries).catch(err => {
              console.warn('[InvoiceWhatsApp] History logging warning:', err.message);
            });
          }
        }

        const sentCount = Number(daemonRes.data?.sent ?? daemonRes.data?.report?.sent ?? 0);
        const failedCount = Number(daemonRes.data?.failed ?? daemonRes.data?.report?.failed ?? Math.max(0, validInvoices.length - sentCount));
        const totalCount = Number(daemonRes.data?.total ?? daemonRes.data?.report?.total ?? validInvoices.length);

        return res.json({
          ...daemonRes.data,
          total: totalCount,
          sent: sentCount,
          failed: failedCount,
          report: {
            total: totalCount,
            sent: sentCount,
            failed: failedCount,
            details: daemonRes.data?.details || daemonRes.data?.report?.details || []
          }
        });
      }
    } catch (_) {
      // Daemon not active, proceed to child_process execution
    }

    // Strategy 3: Execute local agent.js script directly via Node
    if (fs.existsSync(AGENT_SCRIPT)) {
      const tempPayloadPath = path.join(AGENT_DIR, `invoice_batch_${Date.now()}.json`);
      fs.writeFileSync(tempPayloadPath, JSON.stringify(payload, null, 2), 'utf-8');

      const timeoutMs = 150000 + Math.max(0, validInvoices.length - 1) * 45000;
      execFile('node', [AGENT_SCRIPT, '--invoice-batch', `--payload=${tempPayloadPath}`], {
        cwd: AGENT_DIR,
        timeout: timeoutMs,
        maxBuffer: 20 * 1024 * 1024
      }, (error, stdout, stderr) => {
        try { fs.unlinkSync(tempPayloadPath); } catch (_) {}

        if (error) {
          console.error('[InvoiceWhatsApp] Agent execution error:', error, stderr);
        }

        let report = null;
        const reportMatch = (stdout || '').match(/INVOICE_REPORT_JSON:(\{.*\})/);
        if (reportMatch) {
          try { report = JSON.parse(reportMatch[1]); } catch (_) {}
        }

        // Fallback reconstruction if report wasn't emitted cleanly
        if (!report) {
          const progressLines = (stdout || '').match(/INVOICE_PROGRESS_JSON:(\{.*\})/g) || [];
          const details = [];
          progressLines.forEach(line => {
            try {
              const parsed = JSON.parse(line.replace('INVOICE_PROGRESS_JSON:', ''));
              details.push(parsed);
            } catch (_) {}
          });

          const successMatches = (stdout || '').match(/\[SUCCESS\] Invoice (INV-\d+) delivered to (\S+)/g) || [];
          const sentCount = details.filter(d => d.status === 'sent').length || successMatches.length;

          report = {
            total: validInvoices.length,
            sent: sentCount,
            failed: Math.max(0, validInvoices.length - sentCount),
            details: details.length > 0 ? details : successMatches.map(m => {
              const parts = m.match(/\[SUCCESS\] Invoice (INV-\d+) delivered to (\S+)/);
              return {
                invoiceNumber: parts ? parts[1].replace('INV-', '') : '',
                phone: parts ? parts[2] : '',
                status: 'sent'
              };
            }),
            stdout,
            stderr
          };
        }

        if (report && Array.isArray(report.details)) {
          const sentEntries = report.details
            .filter(d => d.status === 'sent')
            .map(d => ({
              invoiceId: String(d.invoiceId || ''),
              invoiceNumber: Number(d.invoiceNumber || 0),
              customerName: String(d.clientName || ''),
              phone: String(d.phone || ''),
              amount: Number(d.amount || 0),
              sentBy: String(req.body.sentBy || 'GG'),
              status: 'sent',
              sentAt: new Date()
            }));
          if (sentEntries.length > 0) {
            InvoiceWhatsAppHistory.insertMany(sentEntries).catch(err => {
              console.warn('[InvoiceWhatsApp] History logging warning:', err.message);
            });
          }
        }

        const sentCount = Number(report?.sent || 0);
        const failedCount = Number(report?.failed !== undefined ? report.failed : Math.max(0, validInvoices.length - sentCount));
        const hasSentAny = sentCount > 0;
        const isFullSuccess = !error && sentCount === validInvoices.length;

        return res.json({
          success: isFullSuccess || hasSentAny,
          total: validInvoices.length,
          sent: sentCount,
          failed: failedCount,
          partial: hasSentAny && failedCount > 0,
          error: error && !hasSentAny ? (error.message || stderr) : null,
          report: {
            ...report,
            total: validInvoices.length,
            sent: sentCount,
            failed: failedCount,
            details: Array.isArray(report?.details) ? report.details : []
          }
        });
      });
      return;
    }

    return res.status(503).json({
      success: false,
      cloudStatus: cloudStatus.status,
      qrCode: cloudStatus.qrCode,
      error: 'WhatsApp Cloud Master is not linked yet. Please scan the QR code in the WhatsApp modal to link official business number (+243 827 722 222).'
    });

  } catch (err) {
    console.error('[InvoiceWhatsApp] Send error:', err);
    return res.status(500).json({ success: false, error: err.message });
  }
});

const { generatePaymentPdfBuffer, generateQuotationPdfBuffer } = require('../services/invoicePdfGenerator');

const DEFAULT_PAYMENT_WHATSAPP_MESSAGE =
  'Dear Valued Client,\nThank you for your payment! Please find attached your official Payment Receipt from Global Gate General Services SARL.\nWe truly appreciate your business and continued trust.';

const DEFAULT_QUOTATION_WHATSAPP_MESSAGE =
  'Dear Valued Client,\nPlease find attached your official Quotation from Global Gate General Services SARL.\nFeel free to reply to this message if you have any questions or would like to confirm.';

function registerTemplateRoutes(slug, key, defaultMsg) {
  router.get(`/${slug}`, async (req, res) => {
    try {
      let doc = await InvoiceWhatsAppTemplate.findOne({ key }).lean();
      if (!doc) {
        doc = await InvoiceWhatsAppTemplate.create({ key, templateMessage: defaultMsg, updatedBy: 'System' });
      }
      return res.json({ success: true, templateMessage: doc.templateMessage || defaultMsg });
    } catch (err) {
      return res.status(500).json({ success: false, error: err.message, templateMessage: defaultMsg });
    }
  });

  router.post(`/${slug}`, async (req, res) => {
    try {
      const { templateMessage, updatedBy } = req.body;
      if (!templateMessage || !templateMessage.trim()) {
        return res.status(400).json({ success: false, error: 'Template message cannot be empty' });
      }
      const doc = await InvoiceWhatsAppTemplate.findOneAndUpdate(
        { key },
        { $set: { templateMessage: templateMessage.trim(), updatedBy: updatedBy || 'GG' } },
        { upsert: true, new: true, setDefaultsOnInsert: true }
      );
      return res.json({ success: true, message: 'Template saved successfully', data: doc });
    } catch (err) {
      return res.status(500).json({ success: false, error: err.message });
    }
  });
}

registerTemplateRoutes('payment-template', 'payment_whatsapp_message', DEFAULT_PAYMENT_WHATSAPP_MESSAGE);
registerTemplateRoutes('quotation-template', 'quotation_whatsapp_message', DEFAULT_QUOTATION_WHATSAPP_MESSAGE);

router.post('/download-payment-pdf', async (req, res) => {
  try {
    const payment = req.body?.payment || req.body;
    if (!payment || typeof payment !== 'object') {
      return res.status(400).json({ success: false, error: 'Payment payload is required' });
    }
    const pdfBuffer = await generatePaymentPdfBuffer(payment);
    const payNum = typeof payment.paymentNumber === 'number'
      ? `PAY-${String(payment.paymentNumber).padStart(6, '0')}`
      : String(payment.paymentNumber || 'PAY-000000');
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${payNum}.pdf"`);
    return res.send(pdfBuffer);
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message });
  }
});

router.post('/download-quotation-pdf', async (req, res) => {
  try {
    const quotation = req.body?.quotation || req.body;
    if (!quotation || typeof quotation !== 'object') {
      return res.status(400).json({ success: false, error: 'Quotation payload is required' });
    }
    const pdfBuffer = await generateQuotationPdfBuffer(quotation);
    const estNum = typeof quotation.estimateNumber === 'number'
      ? `Q-${String(quotation.estimateNumber).padStart(6, '0')}`
      : String(quotation.estimateNumber || 'Q-000000');
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${estNum}.pdf"`);
    return res.send(pdfBuffer);
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message });
  }
});

async function handleDocumentDispatch(req, res, docType, defaultMsg) {
  try {
    const items = Array.isArray(req.body?.items) ? req.body.items : [];
    const { templateMessage, phoneOverrides = {}, sentBy = 'GG' } = req.body || {};
    if (items.length === 0) {
      return res.status(400).json({ success: false, error: `No ${docType} records provided.` });
    }
    const cloudStatus = cloudWhatsAppService.getCloudWhatsAppStatus();
    if (!cloudStatus.isReady) {
      return res.status(503).json({
        success: false,
        cloudStatus: cloudStatus.status,
        qrCode: cloudStatus.qrCode,
        error: 'WhatsApp Cloud Master is not linked yet. Please scan the QR code to link official business number (+243 827 722 222).'
      });
    }
    const result = await cloudWhatsAppService.dispatchDocumentsCloud({
      docType,
      items,
      templateMessage: (templateMessage || defaultMsg).trim(),
      phoneOverrides,
      sentBy
    });
    return res.json({
      success: result.success,
      total: result.total,
      sent: result.sent,
      failed: result.failed,
      details: result.details || [],
      report: result
    });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message });
  }
}

router.post('/send-payment', verifyWhatsAppAccess, (req, res) => handleDocumentDispatch(req, res, 'payment', DEFAULT_PAYMENT_WHATSAPP_MESSAGE));
router.post('/send-quotation', verifyWhatsAppAccess, (req, res) => handleDocumentDispatch(req, res, 'quotation', DEFAULT_QUOTATION_WHATSAPP_MESSAGE));

module.exports = router;
