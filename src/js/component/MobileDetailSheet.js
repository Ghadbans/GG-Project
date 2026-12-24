import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import dayjs from 'dayjs';
import { toast } from 'react-toastify';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { selectCurrentUser } from '../features/auth/authSlice';
import { cachedGet } from '../utils/apiCache';
import { canAccessModule } from '../utils/permissionUtils';
import { API_BASE_URL, ENDPOINT_URL } from '../apiConfig';
import { normalizeImageDataUrl, resolveAssetUrl } from '../utils/formatUtils';
import { registerModalDismiss } from '../utils/modalBackManager';
import {
  Drawer,
  Box,
  Typography,
  IconButton,
  Card,
  Divider,
  Button,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import EditIcon from '@mui/icons-material/Edit';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import TransformIcon from '@mui/icons-material/Transform';
import PrintIcon from '@mui/icons-material/Print';
import Inventory2OutlinedIcon from '@mui/icons-material/Inventory2Outlined';
import PhoneIcon from '@mui/icons-material/Phone';
import EmailIcon from '@mui/icons-material/Email';
import WhatsAppIcon from '@mui/icons-material/WhatsApp';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import StorefrontIcon from '@mui/icons-material/Storefront';
import BadgeIcon from '@mui/icons-material/Badge';
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong';
import AttachFileIcon from '@mui/icons-material/AttachFile';
import CameraAltIcon from '@mui/icons-material/CameraAlt';
import PhotoCameraIcon from '@mui/icons-material/PhotoCamera';
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf';
import CircularProgress from '@mui/material/CircularProgress';
import Badge from '@mui/material/Badge';
import DocumentAttachmentsModal from './DocumentAttachmentsModal';
import AttachmentPreviewDialog from './AttachmentPreviewDialog';
import MobileDocumentPrintModal from './MobileDocumentPrintModal';
import { notifyWarning } from '../utils/nonBlockingDialog';

function safeText(val, fallback = '') {
  if (val === null || val === undefined) return fallback;
  if (typeof val === 'string' || typeof val === 'number') return String(val);
  if (typeof val === 'object') {
    if (val.itemName) return safeText(val.itemName, fallback);
    if (val.customerName) return safeText(val.customerName, fallback);
    if (val.Customer) return safeText(val.Customer, fallback);
    if (val.employeeName) return safeText(val.employeeName, fallback);
    if (val.technicianAssign) return safeText(val.technicianAssign, fallback);
    if (val.name) return safeText(val.name, fallback);
    if (val.expensesCategory) return safeText(val.expensesCategory, fallback);
    if (val.category) return safeText(val.category, fallback);
    if (val.projectName) return safeText(val.projectName, fallback);
    if (val.newCode) return safeText(val.newCode, fallback);
    if (val.code) return safeText(val.code, fallback);
    if (val.itemDescriptionInfo) return safeText(val.itemDescriptionInfo, fallback);
    if (val.defectDescription) return safeText(val.defectDescription, fallback);
    if (val.description) return safeText(val.description, fallback);
    if (val.label) return safeText(val.label, fallback);
    if (val.title) return safeText(val.title, fallback);
    return fallback;
  }
  return String(val);
}

function getMaintenanceTitle(item, defaultFallback = 'Maintenance Job') {
  if (!item) return defaultFallback;
  const itemDesc = safeText(
    item.itemDescriptionInfo || item.itemDescription || item.applianceDescription || item.itemName || [item.brand, item.model].filter(Boolean).join(' ') || ''
  ).trim();
  const defectDesc = safeText(
    item.defectDescription || item.defect || ''
  ).trim();

  if (itemDesc && defectDesc) {
    if (itemDesc.toLowerCase() === defectDesc.toLowerCase()) {
      return itemDesc;
    }
    return `${itemDesc} - ${defectDesc}`;
  }
  if (itemDesc) return itemDesc;
  if (defectDesc) return defectDesc;
  return defaultFallback;
}

function formatMoney(val) {
  if (val === undefined || val === null || isNaN(val)) return '$ 0.00';
  return '$ ' + Number(val).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function sanitizeRecordId(rawId) {
  if (rawId === null || rawId === undefined) return '';
  const str = String(rawId).trim();
  if (!str || str === 'null' || str === 'undefined') return '';
  return str;
}

function getItemImageSrc(item) {
  if (!item) return null;
  const firstArrayImg = Array.isArray(item.images) && item.images.length > 0 ? item.images[0] : null;
  const candidates = [
    item.data,
    item.imageUrl,
    item.image,
    firstArrayImg,
    item.img,
    item.picture,
    item.photo,
    item.itemImage,
    item.imageURL,
    item.imagesURL
  ];
  for (const cand of candidates) {
    if (!cand) continue;
    const url = normalizeImageDataUrl(cand, item.contentType);
    if (url) return url;
    if (typeof cand === 'string') {
      const resolved = resolveAssetUrl(cand);
      if (resolved) return resolved;
    }
  }
  return null;
}

function getStatusChip(status, balanceDue, totalAmount) {
  const isPaid = parseFloat(balanceDue || 0) <= 0 && parseFloat(totalAmount || 0) > 0;
  const rawStat = safeText(isPaid ? 'Paid' : (status || 'Draft'), 'Draft');
  const stat = rawStat.toLowerCase();

  let bg = '#F1F5F9';
  let color = '#475569';

  switch (stat) {
    case 'paid':
    case 'close':
      bg = '#DCFCE7';
      color = '#15803D';
      break;
    case 'converted':
      bg = '#EDE9FE';
      color = '#6D28D9';
      break;
    case 'open':
    case 'sent':
    case 'active':
      bg = '#DBEAFE';
      color = '#1D4ED8';
      break;
    case 'pending':
    case 'in progress':
      bg = '#FEF3C7';
      color = '#B45309';
      break;
    case 'reschedule':
      bg = '#F3E8FF';
      color = '#7E22CE';
      break;
    case 'cancel':
    case 'overdue':
    case 'decline':
    case 'fired':
      bg = '#FEE2E2';
      color = '#B91C1C';
      break;
    case 'partially-paid':
      bg = '#FFEDD5';
      color = '#C2410C';
      break;
    default:
      bg = '#F1F5F9';
      color = '#475569';
  }

  return (
    <Chip
      label={rawStat.toUpperCase()}
      size="small"
      sx={{
        backgroundColor: bg,
        color: color,
        fontWeight: 700,
        fontSize: '0.68rem',
        height: 24,
        borderRadius: 2
      }}
    />
  );
}

function MobileDetailSheet({ open, onClose, record, type }) {
  const navigate = useNavigate();
  const user = useSelector(selectCurrentUser);
  const [printOpen, setPrintOpen] = useState(false);
  const [grantAccess, setGrantAccess] = useState([]);
  const [grantAccessDoc, setGrantAccessDoc] = useState(null);
  const [waDialogOpen, setWaDialogOpen] = useState(false);
  const [waPhone, setWaPhone] = useState('');
  const [waMessage, setWaMessage] = useState('');
  const [waSending, setWaSending] = useState(false);
  const [openAttachments, setOpenAttachments] = useState(false);
  const [attachmentCount, setAttachmentCount] = useState(0);
  const [attachmentsList, setAttachmentsList] = useState([]);
  const [previewAttachment, setPreviewAttachment] = useState(null);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [fetchedItemImageSrc, setFetchedItemImageSrc] = useState(null);
  const [itemImgError, setItemImgError] = useState(false);
  const cameraInputRef = useRef(null);

  useEffect(() => {
    setItemImgError(false);
    setFetchedItemImageSrc(null);
    const docId = sanitizeRecordId(record?._id || record?.id);
    const isItemType = type === 'items' || type === 'tech_store';
    if (!open || !isItemType || !docId) return;
    const directSrc = getItemImageSrc(record);
    if (directSrc || record?.hasImage === false) return;

    let cancelled = false;
    axios
      .get(`${ENDPOINT_URL}/get-item/${docId}`)
      .then((res) => {
        if (cancelled) return;
        const fullItem = res?.data?.data;
        const resolved = getItemImageSrc(fullItem);
        if (resolved) {
          setFetchedItemImageSrc(resolved);
        }
      })
      .catch(() => {
        // Ignore image fetch failure; placeholder icon will remain visible
      });
    return () => {
      cancelled = true;
    };
  }, [open, record, type]);

  const fetchAttachments = async () => {
    const docId = sanitizeRecordId(record?._id || record?.id);
    if (!docId || type === 'items' || type === 'tech_store') return;
    try {
      const res = await axios.get(`${ENDPOINT_URL}/attachments/${docId}`);
      const list = Array.isArray(res.data?.data) ? res.data.data : [];
      setAttachmentsList(list);
      setAttachmentCount(res.data?.count || list.length || 0);
    } catch (err) {
      // ignore
    }
  };

  useEffect(() => {
    const docId = sanitizeRecordId(record?._id || record?.id);
    if (open && docId && type !== 'items' && type !== 'tech_store') {
      fetchAttachments();
    } else {
      setAttachmentsList([]);
      setAttachmentCount(0);
    }
  }, [open, record?._id, record?.id, type]);

  const handleDirectCameraCapture = async (e) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    const file = files[0];
    const docId = record?._id || record?.id;
    if (!docId) return;

    if (file.size > 15 * 1024 * 1024) {
      toast.error('Photo exceeds 15MB limit.');
      return;
    }

    const typeMapping = {
      invoices: 'Invoice',
      quotations: 'Estimation',
      estimates: 'Estimation',
      maintenance: 'Maintenance',
      maintenance_orders: 'MaintenanceOrder',
      projects: 'Project'
    };
    const documentType = typeMapping[type] || 'Invoice';

    let docNumber = '';
    if (type === 'invoices') docNumber = `INV-${String(record?.invoiceNumber || '').padStart(6, '0')}`;
    else if (type === 'quotations' || type === 'estimates') docNumber = `Q-${String(record?.estimateNumber || '').padStart(6, '0')}`;
    else if (type === 'maintenance' || type === 'maintenance_orders') docNumber = safeText(record?.serviceNumber || record?.orderNumber || record?.maintenanceNumber);
    else if (type === 'projects') docNumber = `P-${String(record?.projectNumber || '').padStart(6, '0')}`;

    const finalFileName = file.name && file.name !== 'image.jpg' && file.name !== 'input_file.jpg'
      ? file.name
      : `${docNumber || 'Photo'}_${dayjs().format('YYYYMMDD_HHmmss')}.jpg`;

    const formData = new FormData();
    formData.append('files', file, finalFileName);
    formData.append('documentId', docId);
    formData.append('documentType', documentType);
    formData.append('documentNumber', docNumber);
    formData.append('uploadedBy', user?.data?.userName || 'Staff');
    formData.append('branchId', user?.data?.selectedBranch || 'HQ');

    try {
      setUploadingPhoto(true);
      const res = await axios.post(`${ENDPOINT_URL}/upload-attachment`, formData);
      toast.success('Photo uploaded & archived successfully!');
      fetchAttachments();
    } catch (err) {
      console.error('Error uploading photo:', err);
      toast.error('Failed to upload photo. Please try again.');
    } finally {
      setUploadingPhoto(false);
      if (cameraInputRef.current) {
        cameraInputRef.current.value = '';
      }
    }
  };

  const renderAttachmentsCard = () => (
    <Card sx={{ borderRadius: 3.5, p: 2, mb: 2, backgroundColor: '#ffffff', boxShadow: '0 2px 10px rgba(0,0,0,0.04)' }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <PhotoCameraIcon sx={{ color: '#30368a', fontSize: 20 }} />
          <Typography variant="caption" sx={{ color: '#64748B', fontWeight: 700, textTransform: 'uppercase' }}>
            Photos & Attachments {attachmentCount > 0 ? `(${attachmentCount})` : ''}
          </Typography>
        </Box>
        {attachmentCount > 0 && (
          <Chip
            label={`${attachmentCount} Archived`}
            size="small"
            sx={{ backgroundColor: '#EEF2FF', color: '#30368a', fontWeight: 700, height: 22 }}
          />
        )}
      </Box>

      {/* Direct Action Buttons for Technicians / Users */}
      <Box sx={{ display: 'flex', gap: 1, mb: attachmentsList.length > 0 ? 1.5 : 0 }}>
        <Button
          fullWidth
          variant="contained"
          size="small"
          disabled={uploadingPhoto}
          startIcon={uploadingPhoto ? <CircularProgress size={16} color="inherit" /> : <CameraAltIcon />}
          onClick={() => {
            if (cameraInputRef.current) cameraInputRef.current.click();
          }}
          sx={{
            backgroundColor: '#30368a',
            textTransform: 'none',
            fontWeight: 700,
            fontSize: '0.82rem',
            py: 0.9,
            borderRadius: 2.5,
            '&:hover': { backgroundColor: '#252b70' }
          }}
        >
          {uploadingPhoto ? 'Uploading...' : 'Take Photo'}
        </Button>
        <Button
          fullWidth
          variant="outlined"
          size="small"
          startIcon={<AttachFileIcon />}
          onClick={() => setOpenAttachments(true)}
          sx={{
            borderColor: '#cbd5e1',
            color: '#334155',
            textTransform: 'none',
            fontWeight: 700,
            fontSize: '0.82rem',
            py: 0.9,
            borderRadius: 2.5,
            '&:hover': { borderColor: '#94a3b8', backgroundColor: '#f8fafc' }
          }}
        >
          {attachmentCount > 0 ? 'Manage Files' : 'Upload Files'}
        </Button>
      </Box>

      {/* Hidden direct camera input for 1-tap photo capture */}
      <input
        type="file"
        accept="image/*"
        capture="environment"
        ref={cameraInputRef}
        onChange={handleDirectCameraCapture}
        style={{ display: 'none' }}
      />

      {/* Mini Horizontal Scroll Preview of Photos/Files if any */}
      {attachmentsList.length > 0 && (
        <Box sx={{ display: 'flex', gap: 1.5, overflowX: 'auto', pt: 1.5, pb: 0.5, '::-webkit-scrollbar': { display: 'none' } }}>
          {attachmentsList.map((att) => {
            const isImg = (att.contentType || '').startsWith('image/') || /\.(png|jpe?g|webp|gif)$/i.test(att.fileName);
            return (
              <Box
                key={att._id}
                onClick={() => setPreviewAttachment(att)}
                sx={{
                  flexShrink: 0,
                  width: 72,
                  cursor: 'pointer',
                  textAlign: 'center'
                }}
              >
                <Box
                  sx={{
                    width: 72,
                    height: 72,
                    borderRadius: 2,
                    overflow: 'hidden',
                    border: '1px solid #e2e8f0',
                    backgroundColor: '#f8fafc',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}
                >
                  {isImg ? (
                    <img
                      src={`${ENDPOINT_URL}/attachment-file/${att._id}?token=${encodeURIComponent((typeof localStorage !== 'undefined' && localStorage.getItem('token')) || '')}`}
                      alt={att.fileName}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                  ) : (
                    <PictureAsPdfIcon sx={{ color: '#ef4444', fontSize: 32 }} />
                  )}
                </Box>
                <Typography
                  variant="caption"
                  noWrap
                  sx={{ display: 'block', fontSize: '10px', color: '#64748b', mt: 0.4, maxWidth: 72 }}
                >
                  {att.fileName}
                </Typography>
              </Box>
            );
          })}
        </Box>
      )}
    </Card>
  );

  useEffect(() => {
    if (open && typeof onClose === 'function') {
      return registerModalDismiss(onClose);
    }
  }, [open, onClose]);

  useEffect(() => {
    const fetchAccess = async () => {
      if (!user?.data?.id) return;
      try {
        const res = await cachedGet(`${ENDPOINT_URL}/grantAccess`);
        const userAccess = res?.data?.data?.find(
          (row) => row.userID === user?.data?.id || (row.employeeName || '').trim().toLowerCase() === (user?.data?.userName || '').trim().toLowerCase()
        );
        if (userAccess) {
          setGrantAccessDoc(userAccess);
          if (Array.isArray(userAccess.modules)) {
            setGrantAccess(userAccess.modules);
          }
        }
      } catch (err) {
        console.error('Error loading grantAccess in MobileDetailSheet:', err);
      }
    };
    if (open) {
      fetchAccess();
    }
  }, [open, user]);

  const userName = user?.data?.userName || '';
  const userRole = user?.data?.role || '';
  const userDepartment = user?.data?.department || '';
  const isSuperUser = userName === 'GG';
  const canViewCosts = userRole?.toUpperCase() !== 'TECHNICIAN' && 
                       userRole?.toUpperCase() !== 'TECHNICIEN' && 
                       userDepartment?.toUpperCase() !== 'TECHNICIAN' && 
                       userDepartment?.toUpperCase() !== 'TECHNICIEN';
  const isTechnician = userRole?.toUpperCase() === 'TECHNICIAN' || 
                       userRole?.toUpperCase() === 'TECHNICIEN' || 
                       userDepartment?.toUpperCase() === 'TECHNICIAN' || 
                       userDepartment?.toUpperCase() === 'TECHNICIEN';

  const resolveTypeModule = (t) => {
    const typeToModule = {
      invoices: 'Invoice',
      quotations: 'Estimate',
      estimates: 'Estimate',
      customers: 'Customer',
      items: 'Item',
      maintenance: 'Maintenance',
      maintenance_orders: 'Maintenance-Order',
      payments: 'Payment',
      expenses: 'Expenses',
      projects: 'Project',
      purchases: 'Purchase',
      delivery_notes: 'Delivery-Note',
      employees: 'Employee',
      suppliers: 'Supplier'
    };
    return typeToModule[t] || t || '';
  };

  const canEdit = (t) => canAccessModule(user?.data, grantAccess, resolveTypeModule(t), 'edit');
  const canView = (t) => canAccessModule(user?.data, grantAccess, resolveTypeModule(t), 'view');
  const canSendInvoiceWhatsApp =
    type === 'invoices' &&
    (isSuperUser || (canView('invoices') && Boolean(grantAccessDoc?.whatsappInvoice)));

  if (!record) return null;

  try {
    const id = sanitizeRecordId(record?._id || record?.id);
    const isTechStore = type === 'tech_store' || isTechnician;
    const isItem = type === 'items' || isTechStore;

    // Safe title extraction
    let title = 'Record Detail';
    let refNum = '';
    let customerName = safeText(record?.customerName?.customerName || record?.customerName || record?.customer || record?.Customer || record?.clientName);

    const lineItems = Array.isArray(record?.items) && record.items.length > 0
      ? record.items
      : (Array.isArray(record?.itemInfo) && record.itemInfo.length > 0 ? record.itemInfo : []);
    const calcLineTotal = lineItems.reduce((acc, it) => {
      const qty = Number(it?.itemQty ?? it?.itemQuantity ?? it?.quantity ?? 1);
      const rate = Number(it?.itemRate ?? it?.itemSellingPrice ?? it?.rate ?? it?.price ?? 0);
      return acc + (Number(it?.itemAmount) || Number(it?.itemTotal) || (qty * rate));
    }, 0);

    let totalAmount = Number(record?.totalInvoice ?? record?.totalAmount ?? record?.totalEstimate ?? record?.total ?? record?.amount ?? (calcLineTotal > 0 ? calcLineTotal : 0));
    let balanceDue = Number(record?.balanceDue ?? (type === 'invoices' ? totalAmount : 0));

    if (type === 'invoices') {
      refNum = typeof record?.invoiceNumber === 'number' ? `INV-${String(record.invoiceNumber).padStart(6, '0')}` : safeText(record?.invoiceNumber, 'INV-000000');
      title = refNum;
    } else if (type === 'quotations' || type === 'estimates') {
      refNum = typeof record?.estimateNumber === 'number'
        ? `Q-${String(record.estimateNumber).padStart(6, '0')}`
        : (String(record?.estimateNumber || record?.estimateName || '').replace(/^(EST|QUO|QT|Q)\s*-?/i, 'Q-') || 'Q-000000');
      title = refNum;
    } else if (type === 'customers') {
      title = customerName || 'Customer';
    } else if (isItem) {
      title = safeText(record?.itemName || record?.name, 'Store Item');
    } else if (type === 'maintenance') {
      refNum = record?.serviceNumber ? (String(record.serviceNumber).startsWith('M-') ? record.serviceNumber : `M-${String(record.serviceNumber).padStart(6, '0')}`) : 'Job Card';
      title = refNum;
    } else if (type === 'maintenance_orders') {
      title = safeText(record?.serviceNumber || record?.orderNumber || record?.maintenanceNumber, 'Maintenance Order');
    } else if (type === 'payments') {
      title = `PAY-${safeText(record?.paymentNumber || id?.substring(0, 6) || '001')}`;
    } else if (type === 'expenses') {
      title = safeText(record?.expenseCategory?.expensesCategory || record?.expenseCategory || record?.category, 'Daily Expense');
    } else if (type === 'projects') {
      title = safeText(record?.projectName || record?.project, 'Project');
    } else if (type === 'employees') {
      title = safeText(record?.employeeName || record?.name, 'Employee');
    } else if (type === 'suppliers') {
      title = safeText(record?.supplierName || record?.name, 'Supplier');
    }

        const maintenanceHeading = (type === 'maintenance' || type === 'maintenance_orders')
      ? getMaintenanceTitle(record, '')
      : '';

    const isMaintenanceOrder = type === 'maintenance' || type === 'maintenance_orders';
    const isConverted = isMaintenanceOrder && (record?.Converted === true || record?.status === 'Converted');

    // Handle Edit Navigation
    const handleEdit = () => {
      if (!id) return;
      if (isConverted) {
        notifyWarning("This maintenance order has been converted to an invoice. You cannot edit it until the converted invoice is deleted.");
        return;
      }
      onClose();
      if (type === 'invoices') navigate(`/InvoiceFormUpdate/${id}`);
      else if (type === 'quotations' || type === 'estimates') navigate(`/EstimateInvoiceFormUpdate/${id}`);
      else if (type === 'customers') navigate(`/CustomerFormUpdate/${id}`);
      else if (type === 'items') navigate(`/ItemFormUpdate/${id}`);
      else if (type === 'maintenance') navigate(`/MaintenanceUpdateView/${id}`);
      else if (type === 'maintenance_orders') navigate(`/MaintenanceOrderUpdate/${id}`);
      else if (type === 'payments') navigate(`/PaymentInformationUpdate/${id}`);
      else if (type === 'expenses') navigate(`/DailyExpenseUpdate/${id}`);
      else if (type === 'employees') navigate(`/EmployeeUpdateView/${id}`);
      else if (type === 'suppliers') navigate(`/SupplierFormUpdate/${id}`);
      else if (type === 'purchases') navigate(`/PurchaseFormUpdate/${id}`);
      else if (type === 'delivery_notes') navigate(`/DeliveryNoteUpdate/${id}`);
    };

    // Handle Convert Action
    const handleConvert = () => {
      if (isConverted) {
        notifyWarning("This maintenance order has already been converted to an invoice.");
        return;
      }
      onClose();
      if (type === 'quotations' || type === 'estimates') navigate(`/EstimateViewConvertToInvoice/${id}`);
      else if (type === 'invoices') navigate(`/PaymentInformationForm/${id}`);
      else if (type === 'maintenance') navigate(`/EstimateInvoiceForm`);
    };

    const isPrintable = type === 'invoices' || type === 'quotations' || type === 'estimates' || type === 'payments' || type === 'maintenance';

    return (
      <>
        <Drawer
          anchor="right"
          open={open}
          onClose={onClose}
          className="MobileDetailSheet-drawer"
          PaperProps={{
            className: 'MobileDetailSheet-paper',
            sx: {
              width: '100%',
              maxWidth: '100vw',
              left: 0,
              right: 0,
              m: 0,
              borderRadius: 0,
              backgroundColor: '#F8FAFC',
              boxSizing: 'border-box',
              overflowX: 'hidden'
            }
          }}
        >
          {/* ── STICKY TOP HEADER WITH PRINT/PDF ACTION ── */}
          <Box
            className="MobileDetailSheet-header"
            sx={{
              position: 'sticky',
              top: 0,
              left: 0,
              right: 0,
              width: '100%',
              maxWidth: '100%',
              m: 0,
              borderRadius: 0,
              boxSizing: 'border-box',
              overflow: 'hidden',
              zIndex: 1100,
              backgroundColor: '#30368a',
              color: '#ffffff',
              px: 1,
              pt: 'calc(10px + env(safe-area-inset-top, 0px))',
              pb: 1.2,
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 0.5,
              boxShadow: '0 2px 8px rgba(0,0,0,0.15)'
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', minWidth: 0, flex: '1 1 auto', gap: 0.5, overflow: 'hidden' }}>
              <IconButton onClick={onClose} size="small" sx={{ color: '#ffffff', p: 0.5, flexShrink: 0 }}>
                <ArrowBackIcon />
              </IconButton>
              <Typography
                variant="subtitle1"
                sx={{
                  fontWeight: 800,
                  color: '#ffffff',
                  fontSize: '0.95rem',
                  minWidth: 0,
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap'
                }}
                noWrap
              >
                {title}
              </Typography>
              {type === 'invoices' && record?.includeLetter && String(record?.attachedLetter || '').trim() && (
                <Chip
                  label="+ Cover Letter"
                  size="small"
                  sx={{ bgcolor: 'rgba(255,255,255,0.2)', color: '#ffffff', fontWeight: 700, fontSize: '0.68rem', height: 20, flexShrink: 0 }}
                />
              )}
            </Box>

            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, flexShrink: 0 }}>
              {canSendInvoiceWhatsApp && (
                <IconButton
                  size="small"
                  title="Send Invoice via WhatsApp"
                  onClick={() => {
                    const defaultPhone =
                      record?.customerName?.customerPhone ||
                      record?.customerPhone ||
                      record?.phone ||
                      '';
                    setWaPhone(String(defaultPhone || '').trim());
                    setWaMessage(`Hello ${customerName || 'Client'}, please find attached your invoice ${title}.`);
                    setWaDialogOpen(true);
                  }}
                  sx={{
                    backgroundColor: '#25D366',
                    color: '#ffffff',
                    p: 0.65,
                    flexShrink: 0,
                    '&:hover': { backgroundColor: '#1da851' }
                  }}
                >
                  <WhatsAppIcon sx={{ fontSize: 18 }} />
                </IconButton>
              )}

              {isPrintable && !isTechnician && canView(type) && (
                <Button
                  size="small"
                  variant="contained"
                  onClick={() => setPrintOpen(true)}
                  startIcon={<PrintIcon sx={{ fontSize: '15px !important' }} />}
                  sx={{
                    backgroundColor: '#10B981',
                    color: '#ffffff',
                    fontSize: '0.75rem',
                    fontWeight: 700,
                    lineHeight: 1.2,
                    textTransform: 'none',
                    whiteSpace: 'nowrap',
                    flexShrink: 0,
                    minWidth: 'auto',
                    px: 1,
                    py: 0.5,
                    borderRadius: 2,
                    '& .MuiButton-startIcon': { mr: 0.5, ml: 0 },
                    '&:hover': { backgroundColor: '#059669' }
                  }}
                >
                  Print / PDF
                </Button>
              )}

              {!isTechStore && canEdit(type) && (
                <Button
                  size="small"
                  variant="contained"
                  onClick={handleEdit}
                  disabled={isConverted}
                  startIcon={<EditIcon sx={{ fontSize: '15px !important' }} />}
                  sx={{
                    backgroundColor: isConverted ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.22)',
                    color: isConverted ? 'rgba(255,255,255,0.5)' : '#ffffff',
                    fontSize: '0.75rem',
                    fontWeight: 700,
                    lineHeight: 1.2,
                    textTransform: 'none',
                    whiteSpace: 'nowrap',
                    flexShrink: 0,
                    minWidth: 'auto',
                    px: 1,
                    py: 0.5,
                    borderRadius: 2,
                    '& .MuiButton-startIcon': { mr: 0.5, ml: 0 },
                    '&:hover': { backgroundColor: isConverted ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.35)' }
                  }}
                >
                  {isConverted ? 'Converted' : 'Edit'}
                </Button>
              )}

              {canEdit(type) && !isConverted && (type === 'quotations' || type === 'estimates' || type === 'invoices' || type === 'maintenance') && (
                <IconButton
                  size="small"
                  onClick={handleConvert}
                  sx={{
                    color: '#ffffff',
                    backgroundColor: 'rgba(255,255,255,0.18)',
                    p: 0.65,
                    flexShrink: 0,
                    '&:hover': { backgroundColor: 'rgba(255,255,255,0.3)' }
                  }}
                >
                  <TransformIcon sx={{ fontSize: 18 }} />
                </IconButton>
              )}
            </Box>
          </Box>

          {/* ── BODY (VERTICAL STACK OF WHITE CARDS) ── */}
          {isItem ? (
            /* ── ITEM & TECHNICIAN STORE DETAIL VIEW ── */
            <Box sx={{ p: 2, pb: 'calc(80px + env(safe-area-inset-bottom, 0px))' }}>
              <Card sx={{ borderRadius: 3.5, p: 2.5, mb: 2, backgroundColor: '#ffffff', boxShadow: '0 2px 10px rgba(0,0,0,0.04)', textAlign: 'center' }}>
                {(() => {
                  const detailImgSrc = !itemImgError ? (getItemImageSrc(record) || fetchedItemImageSrc) : null;
                  return detailImgSrc ? (
                    <Box
                      component="img"
                      src={detailImgSrc}
                      alt={title}
                      onError={() => setItemImgError(true)}
                      sx={{
                        width: '100%',
                        maxHeight: 220,
                        objectFit: 'contain',
                        borderRadius: 3,
                        mb: 2,
                        backgroundColor: '#f8fafc',
                        p: 1,
                        border: '1px solid #e2e8f0'
                      }}
                    />
                  ) : (
                    <Box
                      sx={{
                        width: '100%',
                        height: 160,
                        borderRadius: 3,
                        backgroundColor: '#eef2ff',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        mb: 2
                      }}
                    >
                      <Inventory2OutlinedIcon sx={{ fontSize: 64, color: '#30368a' }} />
                    </Box>
                  );
                })()}

                <Typography variant="h6" sx={{ fontWeight: 800, color: '#1e293b' }}>
                  {title}
                </Typography>
                <Typography variant="body2" sx={{ color: '#64748B', mt: 0.5 }}>
                  Code: {safeText(
                    record?.itemCode ||
                    record?.code ||
                    (record?.itemUpc?.newCode
                      ? `${record.itemUpc.newCode}${record.itemUpc?.itemNumber ? `-0${record.itemUpc.itemNumber}` : ''}`
                      : record?.itemUpc),
                    'N/A'
                  )}
                </Typography>
                <Box sx={{ display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: 0.8, mt: 1 }}>
                  {(record?.itemCategory || record?.category) && (
                    <Chip
                      label={safeText(record?.itemCategory || record?.category)}
                      size="small"
                      sx={{ backgroundColor: '#f1f5f9', fontWeight: 600, color: '#475569' }}
                    />
                  )}
                  {record?.itemBrand && (
                    <Chip
                      label={safeText(record.itemBrand)}
                      size="small"
                      sx={{ backgroundColor: '#eef2ff', fontWeight: 600, color: '#30368a' }}
                    />
                  )}
                  {record?.itemStore && (
                    <Chip
                      label={safeText(record.itemStore)}
                      size="small"
                      sx={{ backgroundColor: '#f0fdf4', fontWeight: 600, color: '#15803d' }}
                    />
                  )}
                </Box>
              </Card>

              {/* Only show pricing & stock if NOT technician store */}
              {!isTechStore && (
                <Card sx={{ borderRadius: 3.5, p: 2.5, mb: 2, backgroundColor: '#ffffff', boxShadow: '0 2px 10px rgba(0,0,0,0.04)' }}>
                  <Typography variant="caption" sx={{ color: '#64748B', fontWeight: 700, textTransform: 'uppercase', mb: 1.5, display: 'block' }}>
                    Stock & Pricing
                  </Typography>
                  <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2 }}>
                    <Box>
                      <Typography variant="caption" sx={{ color: '#94A3B8' }}>Available Stock</Typography>
                      <Typography variant="h6" sx={{ fontWeight: 800, color: '#10B981' }}>
                        {Number.isFinite(Number(record?.itemQuantity ?? record?.balanceQty ?? record?.quantity ?? 0))
                          ? Number(record?.itemQuantity ?? record?.balanceQty ?? record?.quantity ?? 0)
                          : 0}
                        {record?.unit ? ` ${safeText(record.unit)}` : ''}
                      </Typography>
                    </Box>
                    <Box>
                      <Typography variant="caption" sx={{ color: '#94A3B8' }}>Selling Price</Typography>
                      <Typography variant="h6" sx={{ fontWeight: 800, color: '#30368a' }}>
                        {formatMoney(Number(record?.itemSellingPrice ?? record?.Sell ?? record?.sellPrice ?? 0))}
                      </Typography>
                    </Box>
                  </Box>
                </Card>
              )}

              {/* Item Details / Description */}
              {Boolean(record?.itemDescription || record?.description || record?.specifications) && (
                <Card sx={{ borderRadius: 3.5, p: 2.5, mb: 2, backgroundColor: '#ffffff', boxShadow: '0 2px 10px rgba(0,0,0,0.04)' }}>
                  <Typography variant="caption" sx={{ color: '#64748B', fontWeight: 700, textTransform: 'uppercase', mb: 1, display: 'block' }}>
                    Item Details & Description
                  </Typography>
                  <Typography variant="body2" sx={{ color: '#334155', lineHeight: 1.6 }}>
                    {safeText(record?.itemDescription || record?.description || record?.specifications)}
                  </Typography>
                </Card>
              )}
            </Box>
          ) : type === 'maintenance_orders' || type === 'maintenance' ? (
            /* ── MAINTENANCE / JOB CARD VIEW ── */
            <Box sx={{ p: 2, pb: 'calc(80px + env(safe-area-inset-bottom, 0px))' }}>
              <Card sx={{ borderRadius: 3.5, p: 2.5, mb: 2, backgroundColor: '#ffffff', boxShadow: '0 2px 10px rgba(0,0,0,0.04)' }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1.5 }}>
                  <Box>
                    <Typography variant="caption" sx={{ color: '#64748B', fontWeight: 700, textTransform: 'uppercase' }}>
                      {type === 'maintenance' ? 'Maintenance Job' : 'Service Order'}
                    </Typography>
                    <Typography variant="h5" sx={{ fontWeight: 800, color: '#1E293B', mt: 0.3 }}>
                      {title}
                    </Typography>
                    {maintenanceHeading && (
                      <Typography variant="subtitle1" sx={{ fontWeight: 700, color: '#30368a', mt: 0.5, lineHeight: 1.3 }}>
                        {maintenanceHeading}
                      </Typography>
                    )}
                  </Box>
                  {getStatusChip(isConverted ? 'Converted' : (record?.status || 'Open'), 0, 0)}
                </Box>

                <Divider sx={{ my: 1.5 }} />

                <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1.5 }}>
                  <Box>
                    <Typography variant="caption" sx={{ color: '#94A3B8' }}>Service Date</Typography>
                    <Typography variant="body2" sx={{ fontWeight: 700, color: '#334155' }}>
                      {safeText(record?.dateField || record?.serviceDate || record?.date || record?.createdAt?.substring(0, 10), 'N/A')}
                    </Typography>
                  </Box>
                  <Box>
                    <Typography variant="caption" sx={{ color: '#94A3B8' }}>Assigned Tech</Typography>
                    <Typography variant="body2" sx={{ fontWeight: 700, color: '#334155' }}>
                      {safeText(record?.technicianAssign || record?.technicianName || record?.technician, 'Unassigned')}
                    </Typography>
                  </Box>
                </Box>
              </Card>

              {/* Photos & Attachments Card for Technicians */}
              {renderAttachmentsCard()}

              {/* Client Info */}
              {customerName && (
                <Card sx={{ borderRadius: 3.5, p: 2, mb: 2, backgroundColor: '#ffffff', boxShadow: '0 2px 10px rgba(0,0,0,0.04)' }}>
                  <Typography variant="caption" sx={{ color: '#64748B', fontWeight: 700, textTransform: 'uppercase' }}>
                    Client Information
                  </Typography>
                  <Typography variant="subtitle2" sx={{ fontWeight: 800, color: '#1E293B', mt: 0.5 }}>
                    {customerName}
                  </Typography>
                </Card>
              )}

              {/* Appliance & Defect Info */}
              <Card sx={{ borderRadius: 3.5, p: 2, mb: 2, backgroundColor: '#ffffff', boxShadow: '0 2px 10px rgba(0,0,0,0.04)' }}>
                <Typography variant="caption" sx={{ color: '#64748B', fontWeight: 700, textTransform: 'uppercase', mb: 1.5, display: 'block' }}>
                  Appliance & Defect Info
                </Typography>
                <Box sx={{ display: 'grid', gridTemplateColumns: '1fr', gap: 1.5 }}>
                  {Boolean(record?.itemDescriptionInfo || record?.itemDescription || record?.applianceDescription) && (
                    <Box>
                      <Typography variant="caption" sx={{ color: '#94A3B8' }}>Item / Appliance Description</Typography>
                      <Typography variant="body2" sx={{ fontWeight: 800, color: '#1E293B' }}>
                        {safeText(record?.itemDescriptionInfo || record?.itemDescription || record?.applianceDescription)}
                      </Typography>
                    </Box>
                  )}
                  {Boolean(record?.defectDescription || record?.defect) && (
                    <Box>
                      <Typography variant="caption" sx={{ color: '#94A3B8' }}>Defect Description</Typography>
                      <Typography variant="body2" sx={{ fontWeight: 700, color: '#DC2626' }}>
                        {safeText(record?.defectDescription || record?.defect)}
                      </Typography>
                    </Box>
                  )}
                  {(Boolean(record?.brand) || Boolean(record?.model) || Boolean(record?.serialNo) || Boolean(record?.warranty)) && (
                    <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1.5, pt: 0.5 }}>
                      {Boolean(record?.brand) && (
                        <Box>
                          <Typography variant="caption" sx={{ color: '#94A3B8' }}>Brand</Typography>
                          <Typography variant="body2" sx={{ fontWeight: 600, color: '#334155' }}>
                            {record.brand}
                          </Typography>
                        </Box>
                      )}
                      {Boolean(record?.model) && (
                        <Box>
                          <Typography variant="caption" sx={{ color: '#94A3B8' }}>Model</Typography>
                          <Typography variant="body2" sx={{ fontWeight: 600, color: '#334155' }}>
                            {record.model}
                          </Typography>
                        </Box>
                      )}
                      {Boolean(record?.serialNo) && (
                        <Box>
                          <Typography variant="caption" sx={{ color: '#94A3B8' }}>Serial No.</Typography>
                          <Typography variant="body2" sx={{ fontWeight: 600, color: '#334155' }}>
                            {record.serialNo}
                          </Typography>
                        </Box>
                      )}
                      {Boolean(record?.warranty) && (
                        <Box>
                          <Typography variant="caption" sx={{ color: '#94A3B8' }}>Warranty Status</Typography>
                          <Typography variant="body2" sx={{ fontWeight: 600, color: '#334155' }}>
                            {record.warranty}
                          </Typography>
                        </Box>
                      )}
                    </Box>
                  )}
                  {Boolean(record?.actionTaken || record?.action) && (
                    <Box sx={{ pt: 0.5 }}>
                      <Typography variant="caption" sx={{ color: '#94A3B8' }}>Action Taken</Typography>
                      <Typography variant="body2" sx={{ color: '#334155', fontWeight: 500 }}>
                        {safeText(record?.actionTaken || record?.action)}
                      </Typography>
                    </Box>
                  )}
                  {Boolean(record?.note) && (
                    <Box sx={{ pt: 0.5 }}>
                      <Typography variant="caption" sx={{ color: '#94A3B8' }}>Notes</Typography>
                      <Typography variant="body2" sx={{ color: '#334155', fontStyle: 'italic' }}>
                        {record.note}
                      </Typography>
                    </Box>
                  )}
                </Box>
              </Card>

              {/* Parts Used */}
              {lineItems.length > 0 && (
                <Card sx={{ borderRadius: 3.5, p: 2, mb: 2, backgroundColor: '#ffffff', boxShadow: '0 2px 10px rgba(0,0,0,0.04)' }}>
                  <Typography variant="caption" sx={{ color: '#64748B', fontWeight: 700, textTransform: 'uppercase', mb: 1, display: 'block' }}>
                    Parts / Items Used ({lineItems.length})
                  </Typography>
                  {lineItems.map((it, idx) => {
                    const rawItemName = typeof it?.itemName === 'object' ? it?.itemName?.itemName : it?.itemName;
                    const rawDesc = it?.itemDescription || it?.description || '';
                    const isCustomEmpty = !rawItemName || String(rawItemName).trim().toLowerCase() === 'empty';

                    const itName = isCustomEmpty 
                      ? (rawDesc || `Custom Part #${idx + 1}`) 
                      : (rawItemName || rawDesc || `Item #${idx + 1}`);

                    const itSubDesc = (!isCustomEmpty && rawDesc && rawDesc !== rawItemName) ? rawDesc : '';
                    const qty = Number(it?.itemQty ?? it?.itemQuantity ?? it?.quantity ?? 1);
                    const rate = Number(it?.itemRate ?? it?.itemSellingPrice ?? it?.rate ?? it?.price ?? 0);
                    const lineAmount = Number(it?.itemAmount ?? (qty * rate));
                    const showPrices = canViewCosts && (type === 'maintenance');

                    return (
                      <Box
                        key={idx}
                        sx={{
                          p: 1.5,
                          mb: idx < lineItems.length - 1 ? 1.5 : 0,
                          borderRadius: 2.5,
                          backgroundColor: '#F8FAFC',
                          border: '1px solid #E2E8F0',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: 0.8
                        }}
                      >
                        {/* Part Name / Description - Full Width, No Squish */}
                        <Typography
                          variant="subtitle2"
                          sx={{
                            fontWeight: 800,
                            color: '#1E293B',
                            fontSize: '0.92rem',
                            lineHeight: 1.4,
                            wordBreak: 'break-word'
                          }}
                        >
                          {itName}
                        </Typography>

                        {itSubDesc && (
                          <Typography variant="caption" sx={{ color: '#64748B', display: 'block', mt: -0.2 }}>
                            {itSubDesc}
                          </Typography>
                        )}

                        {/* Metrics Bar */}
                        <Box
                          sx={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            pt: 0.75,
                            borderTop: '1px dashed #E2E8F0',
                            flexWrap: 'wrap',
                            gap: 1
                          }}
                        >
                          <Chip
                            label={`Qty: ${qty}`}
                            size="small"
                            sx={{
                              backgroundColor: '#EEF2FF',
                              color: '#30368a',
                              fontWeight: 800,
                              height: 24,
                              fontSize: '0.75rem'
                            }}
                          />
                          {showPrices && (
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, ml: 'auto' }}>
                              {rate > 0 && (
                                <Typography variant="caption" sx={{ color: '#64748B', fontWeight: 600, whiteSpace: 'nowrap' }}>
                                  Rate: {formatMoney(rate)}
                                </Typography>
                              )}
                              <Typography variant="body2" sx={{ fontWeight: 800, color: '#10B981', fontSize: '0.95rem', whiteSpace: 'nowrap' }}>
                                {formatMoney(lineAmount)}
                              </Typography>
                            </Box>
                          )}
                        </Box>
                      </Box>
                    );
                  })}
                </Card>
              )}

              {/* Financial Breakdown (For Admins in Maintenance Module) */}
              {canViewCosts && (type === 'maintenance') && (
                <Card sx={{ borderRadius: 3.5, p: 2, mb: 2, backgroundColor: '#ffffff', boxShadow: '0 2px 10px rgba(0,0,0,0.04)' }}>
                  <Typography variant="caption" sx={{ color: '#64748B', fontWeight: 700, textTransform: 'uppercase', mb: 1.5, display: 'block' }}>
                    Cost & Financial Summary
                  </Typography>
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Typography variant="body2" sx={{ color: '#64748B' }}>Parts Subtotal</Typography>
                      <Typography variant="body2" sx={{ fontWeight: 700, color: '#1E293B' }}>
                        {formatMoney(calcLineTotal > 0 ? calcLineTotal : (record?.subTotal || 0))}
                      </Typography>
                    </Box>
                    {Number(record?.adjustmentNumber || record?.laborFees || 0) > 0 && (
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Typography variant="body2" sx={{ color: '#64748B' }}>
                          Labor Fees {Number(record?.laborQty || 0) > 1 ? `(${record.laborQty} hrs)` : ''}
                        </Typography>
                        <Typography variant="body2" sx={{ fontWeight: 700, color: '#1E293B' }}>
                          {formatMoney(Number(record?.totalLaborFeesGenerale || record?.adjustmentNumber || record?.laborFees || 0))}
                        </Typography>
                      </Box>
                    )}
                    {Number(record?.laborDiscount || 0) > 0 && (
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Typography variant="body2" sx={{ color: '#10B981' }}>
                          Labor Discount ({record.laborDiscount}%)
                        </Typography>
                        <Typography variant="body2" sx={{ fontWeight: 700, color: '#10B981' }}>
                          -{formatMoney(Number(record?.totalDiscount || 0))}
                        </Typography>
                      </Box>
                    )}
                    <Divider sx={{ my: 0.5 }} />
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Typography variant="subtitle2" sx={{ fontWeight: 800, color: '#30368a' }}>Grand Total</Typography>
                      <Typography variant="h6" sx={{ fontWeight: 800, color: '#30368a' }}>
                        {formatMoney(Number(record?.totalInvoice || record?.totalAmount || record?.grandTotal || (calcLineTotal + Number(record?.totalLaborFeesGenerale || record?.adjustmentNumber || 0))))}
                      </Typography>
                    </Box>
                  </Box>
                </Card>
              )}
            </Box>
          ) : type === 'suppliers' ? (
            /* ── SUPPLIER PROFILE VIEW (WITH COMPLETE PHONE DETAILS) ── */
            <Box sx={{ p: 2, pb: 'calc(80px + env(safe-area-inset-bottom, 0px))' }}>
              <Card sx={{ borderRadius: 3.5, p: 2.5, mb: 2, backgroundColor: '#ffffff', boxShadow: '0 2px 10px rgba(0,0,0,0.04)' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1 }}>
                  <Box sx={{ p: 1.2, borderRadius: 2.5, backgroundColor: '#EEF2FF', color: '#30368a' }}>
                    <StorefrontIcon />
                  </Box>
                  <Box sx={{ flex: 1 }}>
                    <Typography variant="caption" sx={{ color: '#64748B', fontWeight: 700, textTransform: 'uppercase' }}>
                      Supplier Details
                    </Typography>
                    <Typography variant="h6" sx={{ fontWeight: 800, color: '#1E293B', mt: 0.2 }}>
                      {safeText(record?.supplierName || record?.name, 'Supplier')}
                    </Typography>
                    {(record?.storeName || record?.companyName) && (
                      <Typography variant="body2" sx={{ color: '#30368a', fontWeight: 600 }}>
                        {safeText(record?.storeName || record?.companyName)}
                      </Typography>
                    )}
                  </Box>
                </Box>
              </Card>

              {/* Contact Information & Quick Actions */}
              <Card sx={{ borderRadius: 3.5, p: 2, mb: 2, backgroundColor: '#ffffff', boxShadow: '0 2px 10px rgba(0,0,0,0.04)' }}>
                <Typography variant="caption" sx={{ color: '#64748B', fontWeight: 700, textTransform: 'uppercase', mb: 1.5, display: 'block' }}>
                  Contact Information
                </Typography>

                {/* Primary Phone */}
                {Boolean(record?.customerPhone1 || record?.phone1 || record?.phone || record?.contact) && (
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', py: 1, borderBottom: '1px solid #F1F5F9' }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <PhoneIcon sx={{ fontSize: 18, color: '#64748B' }} />
                      <Box>
                        <Typography variant="body2" sx={{ fontWeight: 700, color: '#1E293B' }}>
                          {safeText(record?.customerPhone1 || record?.phone1 || record?.phone || record?.contact)}
                        </Typography>
                        <Typography variant="caption" sx={{ color: '#94A3B8' }}>Primary Phone</Typography>
                      </Box>
                    </Box>
                    <Box sx={{ display: 'flex', gap: 0.5 }}>
                      <IconButton size="small" component="a" href={`tel:${safeText(record?.customerPhone1 || record?.phone1 || record?.phone || record?.contact)}`} sx={{ color: '#10B981', backgroundColor: '#ECFDF5', p: 0.8 }}>
                        <PhoneIcon fontSize="small" />
                      </IconButton>
                      <IconButton size="small" component="a" href={`https://wa.me/${safeText(record?.customerPhone1 || record?.phone1 || record?.phone || record?.contact).replace(/[^0-9]/g, '')}`} target="_blank" sx={{ color: '#25D366', backgroundColor: '#F0FDF4', p: 0.8 }}>
                        <WhatsAppIcon fontSize="small" />
                      </IconButton>
                    </Box>
                  </Box>
                )}

                {/* Secondary Phone */}
                {Boolean(record?.customerPhone2 || record?.phone2) && (
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', py: 1, borderBottom: '1px solid #F1F5F9' }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <PhoneIcon sx={{ fontSize: 18, color: '#64748B' }} />
                      <Box>
                        <Typography variant="body2" sx={{ fontWeight: 700, color: '#1E293B' }}>
                          {safeText(record?.customerPhone2 || record?.phone2)}
                        </Typography>
                        <Typography variant="caption" sx={{ color: '#94A3B8' }}>Secondary Phone</Typography>
                      </Box>
                    </Box>
                    <Box sx={{ display: 'flex', gap: 0.5 }}>
                      <IconButton size="small" component="a" href={`tel:${safeText(record?.customerPhone2 || record?.phone2)}`} sx={{ color: '#10B981', backgroundColor: '#ECFDF5', p: 0.8 }}>
                        <PhoneIcon fontSize="small" />
                      </IconButton>
                      <IconButton size="small" component="a" href={`https://wa.me/${safeText(record?.customerPhone2 || record?.phone2).replace(/[^0-9]/g, '')}`} target="_blank" sx={{ color: '#25D366', backgroundColor: '#F0FDF4', p: 0.8 }}>
                        <WhatsAppIcon fontSize="small" />
                      </IconButton>
                    </Box>
                  </Box>
                )}

                {record?.email && (
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', py: 1, borderBottom: '1px solid #F1F5F9' }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <EmailIcon sx={{ fontSize: 18, color: '#64748B' }} />
                      <Typography variant="body2" sx={{ fontWeight: 600, color: '#1E293B' }}>
                        {record.email}
                      </Typography>
                    </Box>
                    <IconButton size="small" component="a" href={`mailto:${record.email}`} sx={{ color: '#3B82F6', backgroundColor: '#EFF6FF', p: 0.8 }}>
                      <EmailIcon fontSize="small" />
                    </IconButton>
                  </Box>
                )}
                {record?.address && (
                  <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1, py: 1, borderBottom: Boolean(record?.description || record?.notes) ? '1px solid #F1F5F9' : 'none' }}>
                    <LocationOnIcon sx={{ fontSize: 18, color: '#64748B', mt: 0.3 }} />
                    <Typography variant="body2" sx={{ color: '#334155' }}>
                      {record.address}
                    </Typography>
                  </Box>
                )}
              </Card>

              {/* Description / Notes */}
              {Boolean(record?.description || record?.notes) && (
                <Card sx={{ borderRadius: 3.5, p: 2, mb: 2, backgroundColor: '#ffffff', boxShadow: '0 2px 10px rgba(0,0,0,0.04)' }}>
                  <Typography variant="caption" sx={{ color: '#64748B', fontWeight: 700, textTransform: 'uppercase', mb: 0.5, display: 'block' }}>
                    Notes & Remarks
                  </Typography>
                  <Typography variant="body2" sx={{ color: '#334155', lineHeight: 1.6 }}>
                    {safeText(record?.description || record?.notes)}
                  </Typography>
                </Card>
              )}
            </Box>
          ) : type === 'expenses' ? (
            /* ── DAILY EXPENSE DETAIL VIEW (FC & USD ACCURATE) ── */
            <Box sx={{ p: 2, pb: 'calc(80px + env(safe-area-inset-bottom, 0px))' }}>
              <Card sx={{ borderRadius: 3.5, p: 2.5, mb: 2, backgroundColor: '#ffffff', boxShadow: '0 2px 10px rgba(0,0,0,0.04)' }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <Box>
                    <Typography variant="caption" sx={{ color: '#64748B', fontWeight: 700, textTransform: 'uppercase' }}>
                      Daily Expense
                    </Typography>
                    {Number(record?.amount) > 0 ? (
                      <>
                        <Typography variant="h5" sx={{ fontWeight: 800, color: '#EF4444', mt: 0.3 }}>
                          FC {(Number(record.amount)).toLocaleString()}
                        </Typography>
                        <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#64748B', mt: 0.2 }}>
                          (${Number(record.total || 0).toFixed(2)} USD)
                        </Typography>
                      </>
                    ) : (
                      <Typography variant="h5" sx={{ fontWeight: 800, color: '#EF4444', mt: 0.3 }}>
                        ${(Number(record?.total || 0)).toFixed(2)}
                      </Typography>
                    )}
                  </Box>
                  <Chip
                    label={safeText(record?.expenseCategory?.expensesCategory || record?.expenseCategory || record?.category, 'Expense').toUpperCase()}
                    size="small"
                    sx={{ backgroundColor: '#FEE2E2', color: '#B91C1C', fontWeight: 700, borderRadius: 2 }}
                  />
                </Box>
                <Divider sx={{ my: 1.5 }} />
                <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1.5 }}>
                  <Box>
                    <Typography variant="caption" sx={{ color: '#94A3B8' }}>Expense No</Typography>
                    <Typography variant="body2" sx={{ fontWeight: 700, color: '#334155' }}>
                      {typeof record?.expenseNumber === 'number' ? `D-${String(record.expenseNumber).padStart(6, '0')}` : safeText(record?.expenseNumber, 'D-001')}
                    </Typography>
                  </Box>
                  <Box>
                    <Typography variant="caption" sx={{ color: '#94A3B8' }}>Date</Typography>
                    <Typography variant="body2" sx={{ fontWeight: 700, color: '#334155' }}>
                      {record?.expenseDate || record?.dateField || record?.dataField || record?.date || 'N/A'}
                    </Typography>
                  </Box>
                </Box>
              </Card>

              {/* Account, Employee, and Rate Details */}
              <Card sx={{ borderRadius: 3.5, p: 2, mb: 2, backgroundColor: '#ffffff', boxShadow: '0 2px 10px rgba(0,0,0,0.04)' }}>
                <Typography variant="caption" sx={{ color: '#64748B', fontWeight: 700, textTransform: 'uppercase', mb: 1, display: 'block' }}>
                  Transaction Info
                </Typography>
                {(record?.accountName || record?.accountNameInfo) && (
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', py: 0.8, borderBottom: '1px solid #F1F5F9' }}>
                    <Typography variant="body2" sx={{ color: '#64748B' }}>Paid To / Account</Typography>
                    <Typography variant="body2" sx={{ fontWeight: 700, color: '#1E293B' }}>
                      {safeText(record.accountName || record.accountNameInfo)}
                    </Typography>
                  </Box>
                )}
                {(record?.employeeName || record?.employee) && (
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', py: 0.8, borderBottom: '1px solid #F1F5F9' }}>
                    <Typography variant="body2" sx={{ color: '#64748B' }}>Recorded By</Typography>
                    <Typography variant="body2" sx={{ fontWeight: 700, color: '#1E293B' }}>
                      {safeText(record.employeeName || record.employee)}
                    </Typography>
                  </Box>
                )}
                {Number(record?.rate) > 0 && (
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', py: 0.8, borderBottom: '1px solid #F1F5F9' }}>
                    <Typography variant="body2" sx={{ color: '#64748B' }}>Exchange Rate</Typography>
                    <Typography variant="body2" sx={{ fontWeight: 700, color: '#30368a' }}>
                      1 USD = {Number(record.rate).toLocaleString()} FC
                    </Typography>
                  </Box>
                )}
              </Card>

              {/* Description / Reason */}
              {Boolean(record?.description || record?.reason) && (
                <Card sx={{ borderRadius: 3.5, p: 2, mb: 2, backgroundColor: '#ffffff', boxShadow: '0 2px 10px rgba(0,0,0,0.04)' }}>
                  <Typography variant="caption" sx={{ color: '#64748B', fontWeight: 700, textTransform: 'uppercase', mb: 0.5, display: 'block' }}>
                    Description / Purpose
                  </Typography>
                  <Typography variant="body2" sx={{ color: '#334155', lineHeight: 1.6 }}>
                    {safeText(record?.description || record?.reason)}
                  </Typography>
                </Card>
              )}
            </Box>
          ) : type === 'employees' ? (
            /* ── EMPLOYEE PROFILE VIEW ── */
            <Box sx={{ p: 2, pb: 'calc(80px + env(safe-area-inset-bottom, 0px))' }}>
              <Card sx={{ borderRadius: 3.5, p: 2.5, mb: 2, backgroundColor: '#ffffff', boxShadow: '0 2px 10px rgba(0,0,0,0.04)' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1 }}>
                  <Box sx={{ p: 1.2, borderRadius: 2.5, backgroundColor: '#EEF2FF', color: '#30368a' }}>
                    <BadgeIcon />
                  </Box>
                  <Box sx={{ flex: 1 }}>
                    <Typography variant="caption" sx={{ color: '#64748B', fontWeight: 700, textTransform: 'uppercase' }}>
                      Employee Profile
                    </Typography>
                    <Typography variant="h6" sx={{ fontWeight: 800, color: '#1E293B', mt: 0.2 }}>
                      {safeText(record?.employeeName || record?.name, 'Employee')}
                    </Typography>
                    <Typography variant="body2" sx={{ color: '#30368a', fontWeight: 600 }}>
                      {safeText(record?.employeeRole || record?.role || record?.position, 'Staff')} {record?.department ? `• ${record.department}` : ''}
                    </Typography>
                  </Box>
                  {getStatusChip(record?.status || 'Employed', 0, 0)}
                </Box>
              </Card>

              {/* Contact Information & Quick Actions */}
              <Card sx={{ borderRadius: 3.5, p: 2, mb: 2, backgroundColor: '#ffffff', boxShadow: '0 2px 10px rgba(0,0,0,0.04)' }}>
                <Typography variant="caption" sx={{ color: '#64748B', fontWeight: 700, textTransform: 'uppercase', mb: 1.5, display: 'block' }}>
                  Contact & Personnel Info
                </Typography>
                {(record?.employeePhone || record?.phone || record?.contact) && (
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', py: 1, borderBottom: '1px solid #F1F5F9' }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <PhoneIcon sx={{ fontSize: 18, color: '#64748B' }} />
                      <Typography variant="body2" sx={{ fontWeight: 600, color: '#1E293B' }}>
                        {safeText(record?.employeePhone || record?.phone || record?.contact)}
                      </Typography>
                    </Box>
                    <Box sx={{ display: 'flex', gap: 0.5 }}>
                      <IconButton size="small" component="a" href={`tel:${safeText(record?.employeePhone || record?.phone || record?.contact)}`} sx={{ color: '#10B981', backgroundColor: '#ECFDF5', p: 0.8 }}>
                        <PhoneIcon fontSize="small" />
                      </IconButton>
                      <IconButton size="small" component="a" href={`https://wa.me/${safeText(record?.employeePhone || record?.phone || record?.contact).replace(/[^0-9]/g, '')}`} target="_blank" sx={{ color: '#25D366', backgroundColor: '#F0FDF4', p: 0.8 }}>
                        <WhatsAppIcon fontSize="small" />
                      </IconButton>
                    </Box>
                  </Box>
                )}
                {(record?.employeeEmail || record?.email) && (
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', py: 1, borderBottom: '1px solid #F1F5F9' }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <EmailIcon sx={{ fontSize: 18, color: '#64748B' }} />
                      <Typography variant="body2" sx={{ fontWeight: 600, color: '#1E293B' }}>
                        {record.employeeEmail || record.email}
                      </Typography>
                    </Box>
                    <IconButton size="small" component="a" href={`mailto:${record.employeeEmail || record.email}`} sx={{ color: '#3B82F6', backgroundColor: '#EFF6FF', p: 0.8 }}>
                      <EmailIcon fontSize="small" />
                    </IconButton>
                  </Box>
                )}
                {(record?.employeeAddress || record?.address) && (
                  <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1, py: 1 }}>
                    <LocationOnIcon sx={{ fontSize: 18, color: '#64748B', mt: 0.3 }} />
                    <Typography variant="body2" sx={{ color: '#334155' }}>
                      {record.employeeAddress || record.address}
                    </Typography>
                  </Box>
                )}
              </Card>
            </Box>
          ) : (
            /* ── INVOICES / QUOTATIONS / PAYMENTS / GENERAL FINANCIAL RECORD ── */
            <Box sx={{ p: 2, pb: 'calc(80px + env(safe-area-inset-bottom, 0px))' }}>
              {/* CARD 1: OVERVIEW & STATUS */}
              <Card sx={{ borderRadius: 3.5, p: 2.5, mb: 2, backgroundColor: '#ffffff', boxShadow: '0 2px 10px rgba(0,0,0,0.04)' }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <Box>
                    <Typography variant="caption" sx={{ color: '#64748B', fontWeight: 700, textTransform: 'uppercase' }}>
                      Total Amount
                    </Typography>
                    <Typography variant="h5" sx={{ fontWeight: 800, color: '#1E293B', mt: 0.3 }}>
                      {formatMoney(totalAmount)}
                    </Typography>
                    {balanceDue > 0 && type === 'invoices' && (
                      <Typography variant="caption" sx={{ color: '#EF4444', fontWeight: 700, display: 'block', mt: 0.2 }}>
                        Balance Due: {formatMoney(balanceDue)}
                      </Typography>
                    )}
                  </Box>
                  {getStatusChip(record?.status, balanceDue, totalAmount)}
                </Box>

                <Divider sx={{ my: 1.5 }} />

                <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1.5 }}>
                  <Box>
                    <Typography variant="caption" sx={{ color: '#94A3B8' }}>Issue Date</Typography>
                    <Typography variant="body2" sx={{ fontWeight: 700, color: '#334155' }}>
                      {record?.dateField || record?.date || record?.paymentDate || record?.createdAt?.substring(0, 10) || 'N/A'}
                    </Typography>
                  </Box>
                  <Box>
                    <Typography variant="caption" sx={{ color: '#94A3B8' }}>Due Date</Typography>
                    <Typography variant="body2" sx={{ fontWeight: 700, color: '#334155' }}>
                      {record?.dueDate || 'Upon Receipt'}
                    </Typography>
                  </Box>
                </Box>
              </Card>

              {/* Photos & Attachments Card */}
              {renderAttachmentsCard()}

              {/* CARD 2: CLIENT DETAILS */}
              {Boolean(customerName || record?.phone || record?.email) && (
                <Card sx={{ borderRadius: 3.5, p: 2, mb: 2, backgroundColor: '#ffffff', boxShadow: '0 2px 10px rgba(0,0,0,0.04)' }}>
                  <Typography variant="caption" sx={{ color: '#64748B', fontWeight: 700, textTransform: 'uppercase' }}>
                    Client Details
                  </Typography>
                  <Typography variant="subtitle2" sx={{ fontWeight: 800, color: '#1E293B', mt: 0.5 }}>
                    {safeText(customerName, 'N/A')}
                  </Typography>
                  {(record?.phone || record?.phone1 || record?.customerName?.phone || record?.contact) && (
                    <Typography variant="caption" sx={{ color: '#64748B', display: 'block', mt: 0.3 }}>
                      Phone: {safeText(record?.phone || record?.phone1 || record?.customerName?.phone || record?.contact)}
                    </Typography>
                  )}
                  {(record?.email || record?.customerName?.email) && (
                    <Typography variant="caption" sx={{ color: '#64748B', display: 'block' }}>
                      Email: {safeText(record?.email || record?.customerName?.email)}
                    </Typography>
                  )}
                </Card>
              )}

              {/* CARD 3: LINE ITEMS BREAKDOWN */}
              {lineItems.length > 0 && (
                <Card sx={{ borderRadius: 3.5, p: 2, mb: 2, backgroundColor: '#ffffff', boxShadow: '0 2px 10px rgba(0,0,0,0.04)' }}>
                  <Typography variant="caption" sx={{ color: '#64748B', fontWeight: 700, textTransform: 'uppercase', mb: 1, display: 'block' }}>
                    Items & Services ({lineItems.length})
                  </Typography>
                  {lineItems.map((it, idx) => {
                    const itName = safeText(it?.itemName?.itemName || it?.itemName?.name || it?.itemName || it?.description, `Item #${idx + 1}`);
                    const qty = Number(it?.itemQty ?? it?.itemQuantity ?? it?.quantity ?? 1);
                    let rate = Number(it?.itemRate ?? it?.itemSellingPrice ?? it?.rate ?? it?.price ?? 0);
                    let itTotal = Number(it?.itemAmount ?? it?.itemTotal ?? 0);
                    if (!itTotal && rate > 0) itTotal = qty * rate;
                    if (!itTotal && !rate && lineItems.length === 1 && totalAmount > 0) {
                      itTotal = totalAmount;
                      rate = totalAmount / qty;
                    }
                    return (
                      <Box key={idx} sx={{ py: 1, borderBottom: idx < lineItems.length - 1 ? '1px solid #F1F5F9' : 'none' }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                          <Box sx={{ pr: 1 }}>
                            <Typography variant="body2" sx={{ fontWeight: 700, color: '#1E293B' }}>
                              {itName}
                            </Typography>
                            <Typography variant="caption" sx={{ color: '#64748B' }}>
                              Qty: {qty} × {formatMoney(rate)}
                            </Typography>
                          </Box>
                          <Typography variant="subtitle2" sx={{ fontWeight: 800, color: '#1E293B' }}>
                            {formatMoney(itTotal)}
                          </Typography>
                        </Box>
                      </Box>
                    );
                  })}
                </Card>
              )}

              {/* CARD 4: FINANCIAL BREAKDOWN */}
              <Card sx={{ borderRadius: 3.5, p: 2, mb: 2, backgroundColor: '#ffffff', boxShadow: '0 2px 10px rgba(0,0,0,0.04)' }}>
                <Typography variant="caption" sx={{ color: '#64748B', fontWeight: 700, textTransform: 'uppercase', mb: 1, display: 'block' }}>
                  Financial Breakdown
                </Typography>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', py: 0.5 }}>
                  <Typography variant="body2" sx={{ color: '#64748B' }}>Sub-Total</Typography>
                  <Typography variant="body2" sx={{ fontWeight: 700, color: '#1E293B' }}>
                    {formatMoney(record?.subTotal ?? record?.subtotal ?? totalAmount)}
                  </Typography>
                </Box>
                {Number(record?.discount ?? 0) > 0 && (
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', py: 0.5 }}>
                    <Typography variant="body2" sx={{ color: '#64748B' }}>Discount</Typography>
                    <Typography variant="body2" sx={{ fontWeight: 700, color: '#EF4444' }}>
                      -{formatMoney(record?.discount)}
                    </Typography>
                  </Box>
                )}
                {Number(record?.shippingFee ?? record?.shipping ?? 0) > 0 && (
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', py: 0.5 }}>
                    <Typography variant="body2" sx={{ color: '#64748B' }}>Shipping</Typography>
                    <Typography variant="body2" sx={{ fontWeight: 700, color: '#1E293B' }}>
                      {formatMoney(record?.shippingFee ?? record?.shipping)}
                    </Typography>
                  </Box>
                )}
                <Divider sx={{ my: 1 }} />
                <Box sx={{ display: 'flex', justifyContent: 'space-between', py: 0.5 }}>
                  <Typography variant="subtitle2" sx={{ fontWeight: 800, color: '#1E293B' }}>Total</Typography>
                  <Typography variant="subtitle2" sx={{ fontWeight: 800, color: '#30368a' }}>
                    {formatMoney(totalAmount)}
                  </Typography>
                </Box>
              </Card>
            </Box>
          )}
        </Drawer>

        {/* ── NATIVE-IDENTICAL PRINTOUT & PDF DIALOG ── */}
        {isPrintable && printOpen && (
          <MobileDocumentPrintModal
            open={printOpen}
            onClose={() => setPrintOpen(false)}
            record={record}
            type={type}
          />
        )}

        {/* ── ATTACHMENTS & DOCUMENT UPLOAD MODAL ── */}
        {openAttachments && id && (
          <DocumentAttachmentsModal
            open={openAttachments}
            onClose={() => setOpenAttachments(false)}
            documentId={id}
            documentType={
              type === 'maintenance_orders' ? 'MaintenanceOrder' :
              type === 'maintenance' ? 'Maintenance' :
              type === 'projects' ? 'Project' :
              type === 'quotations' || type === 'estimates' ? 'Estimation' : 'Invoice'
            }
            documentNumber={
              type === 'invoices' ? (typeof record?.invoiceNumber === 'number' ? `INV-${String(record.invoiceNumber).padStart(6, '0')}` : safeText(record?.invoiceNumber, '')) :
              type === 'quotations' || type === 'estimates' ? (typeof record?.estimateNumber === 'number' ? `Q-${String(record.estimateNumber).padStart(6, '0')}` : safeText(record?.estimateNumber, '')) :
              type === 'projects' ? (typeof record?.projectNumber === 'number' ? `P-${String(record.projectNumber).padStart(6, '0')}` : safeText(record?.projectNumber, '')) :
              safeText(record?.serviceNumber || record?.orderNumber || record?.maintenanceNumber, '')
            }
            onAttachmentCountChange={(count) => {
              setAttachmentCount(count);
              fetchAttachments();
            }}
          />
        )}

        {/* ── MOBILE INVOICE WHATSAPP SEND DIALOG (Rule 202) ── */}
        {canSendInvoiceWhatsApp && (
          <Dialog
            open={waDialogOpen}
            onClose={() => !waSending && setWaDialogOpen(false)}
            fullWidth
            maxWidth="xs"
            disableEnforceFocus
            disableRestoreFocus
          >
            <DialogTitle sx={{ bgcolor: '#128C7E', color: '#ffffff', fontSize: '1rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 1 }}>
              <WhatsAppIcon fontSize="small" />
              <span>Send {title} via WhatsApp</span>
            </DialogTitle>
            <DialogContent dividers sx={{ display: 'flex', flexDirection: 'column', gap: 1.5, pt: 2 }}>
              {record?.includeLetter && String(record?.attachedLetter || '').trim() && (
                <Chip
                  label="+ Cover Letter PDF page will be included"
                  size="small"
                  sx={{ alignSelf: 'flex-start', bgcolor: '#dcfce7', color: '#166534', fontWeight: 700 }}
                />
              )}
              <TextField
                label="Recipient WhatsApp Number"
                size="small"
                fullWidth
                placeholder="e.g. +243..."
                value={waPhone}
                onChange={(e) => setWaPhone(e.target.value)}
              />
              <TextField
                label="Message"
                size="small"
                fullWidth
                multiline
                minRows={3}
                value={waMessage}
                onChange={(e) => setWaMessage(e.target.value)}
              />
            </DialogContent>
            <DialogActions sx={{ px: 2, py: 1.5 }}>
              <Button onClick={() => setWaDialogOpen(false)} disabled={waSending}>
                Cancel
              </Button>
              <Button
                variant="contained"
                disabled={waSending || !waPhone.trim()}
                startIcon={waSending ? <CircularProgress size={16} color="inherit" /> : <WhatsAppIcon />}
                sx={{ bgcolor: '#25D366', '&:hover': { bgcolor: '#1da851' }, textTransform: 'none', fontWeight: 700 }}
                onClick={async () => {
                  try {
                    setWaSending(true);
                    const phoneOverrides = {};
                    if (id && waPhone.trim()) phoneOverrides[id] = waPhone.trim();
                    const res = await axios.post(`${ENDPOINT_URL}/invoice-whatsapp/send`, {
                      invoices: [record],
                      templateMessage: waMessage.trim(),
                      phoneOverrides
                    });
                    if (res?.data?.success !== false) {
                      toast.success(`Invoice ${title} sent via WhatsApp!`);
                      setWaDialogOpen(false);
                    } else {
                      toast.error(res?.data?.error || 'Failed to send invoice via WhatsApp.');
                    }
                  } catch (err) {
                    toast.error(err?.response?.data?.error || err?.message || 'WhatsApp dispatch failed.');
                  } finally {
                    setWaSending(false);
                  }
                }}
              >
                {waSending ? 'Sending...' : 'Send Now'}
              </Button>
            </DialogActions>
          </Dialog>
        )}

        {/* ── FULL SCREEN ATTACHMENT PREVIEW DIALOG ── */}
        {Boolean(previewAttachment) && (
          <AttachmentPreviewDialog
            open={Boolean(previewAttachment)}
            onClose={() => setPreviewAttachment(null)}
            attachment={previewAttachment}
          />
        )}
      </>
    );
  } catch (err) {
    console.error('Error rendering MobileDetailSheet:', err);
    return null;
  }
}

export default MobileDetailSheet;
