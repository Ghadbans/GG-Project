import React, { useState, useEffect, useMemo, useRef } from 'react';
import { normalizeImageSrc } from '../../../utils/imageSrcUtils';
import { Player } from '@remotion/player';
import { toPng } from 'html-to-image';
import { MarketingFlyerComposition, MarketingFlyerStill, computeBeatDropTimeline } from './MarketingFlyerComposition';
import '../../view.css';
import {
  Box,
  Container,
  Grid,
  Card,
  CardContent,
  Typography,
  TextField,
  FormControlLabel,
  Checkbox,
  Button,
  CircularProgress,
  Divider,
  Chip,
  Alert,
  IconButton,
  Paper,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Tooltip,
  Tabs,
  Tab,
  Switch,
  styled
} from '@mui/material';
import MuiAppBar from '@mui/material/AppBar';
import Toolbar from '@mui/material/Toolbar';
import CssBaseline from '@mui/material/CssBaseline';
import MuiDrawer from '@mui/material/Drawer';
import List from '@mui/material/List';
import MenuIcon from '@mui/icons-material/Menu';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import CampaignIcon from '@mui/icons-material/Campaign';
import FacebookIcon from '@mui/icons-material/Facebook';
import WhatsAppIcon from '@mui/icons-material/WhatsApp';
import InstagramIcon from '@mui/icons-material/Instagram';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import LaunchIcon from '@mui/icons-material/Launch';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import SendIcon from '@mui/icons-material/Send';
import RefreshIcon from '@mui/icons-material/Refresh';
import CloseIcon from '@mui/icons-material/Close';
import RocketLaunchIcon from '@mui/icons-material/RocketLaunch';
import QrCode2Icon from '@mui/icons-material/QrCode2';
import SettingsIcon from '@mui/icons-material/Settings';
import LinkIcon from '@mui/icons-material/Link';
import axios from 'axios';
import { toast } from 'react-toastify';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { selectCurrentUser, setUser } from '../../../features/auth/authSlice';
import { ENDPOINT_URL, API_BASE_URL } from '../../../apiConfig';
import { cachedGet } from '../../../utils/apiCache';
import SidebarDashE2 from '../../../component/SidebarDashE2';
import NotificationVIewInfo from '../../NotificationVIewInfo';
import MessageAdminView from '../../MessageAdminView';
import Logout from '../../../component/NetworkLogoutIcon';
import { confirmAction } from '../../../utils/nonBlockingDialog';

const drawerWidth = 240;

const AppBar = styled(MuiAppBar, {
  shouldForwardProp: (prop) => prop !== 'open',
})(({ theme, open }) => ({
  zIndex: theme.zIndex.drawer + 1,
  transition: theme.transitions.create(['width', 'margin'], {
    easing: theme.transitions.easing.sharp,
    duration: theme.transitions.duration.leavingScreen,
  }),
  ...(open && {
    marginLeft: drawerWidth,
    width: `calc(100% - ${drawerWidth}px)`,
    transition: theme.transitions.create(['width', 'margin'], {
      easing: theme.transitions.easing.sharp,
      duration: theme.transitions.duration.enteringScreen,
    }),
  }),
}));

const Drawer = styled(MuiDrawer, { shouldForwardProp: (prop) => prop !== 'open' })(
  ({ theme, open }) => ({
    '& .MuiDrawer-paper': {
      position: 'relative',
      whiteSpace: 'nowrap',
      width: drawerWidth,
      transition: theme.transitions.create('width', {
        easing: theme.transitions.easing.sharp,
        duration: theme.transitions.duration.enteringScreen,
      }),
      boxSizing: 'border-box',
      ...(!open && {
        overflowX: 'hidden',
        transition: theme.transitions.create('width', {
          easing: theme.transitions.easing.sharp,
          duration: theme.transitions.duration.leavingScreen,
        }),
        width: theme.spacing(7),
        [theme.breakpoints.up('sm')]: {
          width: theme.spacing(9),
        },
      }),
    },
  }),
);

function MarketingViewAdmin() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const user = useSelector(selectCurrentUser);

  const [sideBar, setSideBar] = useState(false);
  const toggleDrawer = () => setSideBar(!sideBar);

  // Form State
  const [brief, setBrief] = useState('');
  const [whatsappNumber, setWhatsappNumber] = useState('');
  const [productImage, setProductImage] = useState(null);
  const [productImageName, setProductImageName] = useState('');
  const [uploadedImages, setUploadedImages] = useState([]); // Multi-photo references
  const [uploadedVideos, setUploadedVideos] = useState([]); // Short video clips (.mp4/.mov/.webm)
  const [showcaseMedia, setShowcaseMedia] = useState([]); // Unified ordered up to 8 photos/videos with Before/After label + trim
  const [reelStyle, setReelStyle] = useState('standard'); // 'standard' | 'beat_drop'
  const [beatDropOffsetSec, setBeatDropOffsetSec] = useState('4.0');
  const [customAudio, setCustomAudio] = useState(null); // { name, dataUrl } (.mp3/.wav/.m4a)
  const [referenceUrl, setReferenceUrl] = useState('');
  const [creativeDirection, setCreativeDirection] = useState('');
  const [theme, setTheme] = useState('universal'); // 'universal' | 'villa' | 'corporate' | 'industrial' | 'solar'
  const [designMode, setDesignMode] = useState('nairobi_ai'); // 'nairobi_ai' | 'studio'
  const [flyerAspect, setFlyerAspect] = useState('square'); // 'square' | 'reel'
  const [exportingMp4, setExportingMp4] = useState(false);
  const stillContainerRef = useRef(null);
  const [customSlogan, setCustomSlogan] = useState('');
  const [isFullFlyer, setIsFullFlyer] = useState(false);
  const [targetPlatforms, setTargetPlatforms] = useState({
    facebook: true,
    whatsapp: true,
    instagram: true,
  });
  const [previewGenerated, setPreviewGenerated] = useState(false);
  const [loadingPreview, setLoadingPreview] = useState(false);
  const [loadingPublish, setLoadingPublish] = useState(false);
  const [result, setResult] = useState(null);
  const [errorMessage, setErrorMessage] = useState('');

  // Rule 229 (SaaS Phase 2A): Per-tenant social, WhatsApp & SMTP integrations (never falls back to GG credentials for other tenants)
  const [integrations, setIntegrations] = useState({
    tenantId: '',
    isDefaultTenant: false,
    facebook: { connected: false, pageId: '', pageName: '', source: 'none' },
    instagram: { connected: false, igUserId: '', username: '', source: 'none' },
    whatsapp: { connected: false, senderPhone: '', sessionKey: '', source: 'none' },
    smtp: { enabled: false, host: '', port: 587, secure: false, user: '', fromName: '', fromEmail: '', replyToEmail: '', hasPassword: false },
    oauthConfigured: false,
  });
  const [connectModalOpen, setConnectModalOpen] = useState(false);
  const [connectTab, setConnectTab] = useState('oauth'); // 'oauth' | 'manual'
  const [savingIntegration, setSavingIntegration] = useState(false);
  const [startingOAuth, setStartingOAuth] = useState(false);
  const [manualForm, setManualForm] = useState({
    facebookPageId: '',
    facebookPageName: '',
    instagramUserId: '',
    instagramUsername: '',
    pageAccessToken: '',
    whatsappSenderPhone: '',
    smtpEnabled: false,
    smtpHost: '',
    smtpPort: '587',
    smtpSecure: false,
    smtpUser: '',
    smtpPass: '',
    smtpFromName: '',
    smtpFromEmail: '',
    smtpReplyToEmail: '',
  });

  // WhatsApp recipients (saved customer selection list)
  const selfWhatsappNumber = integrations?.whatsapp?.senderPhone || '';
  const [customers, setCustomers] = useState([]);
  const [savedRecipientIds, setSavedRecipientIds] = useState([]);
  const [includeSavedList, setIncludeSavedList] = useState(true);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [pickerSelection, setPickerSelection] = useState([]);
  const [pickerSearch, setPickerSearch] = useState('');
  const [pickerTab, setPickerTab] = useState('withPhone'); // 'withPhone' | 'all' | 'selected'
  const [savingList, setSavingList] = useState(false);
  const [refreshingCustomers, setRefreshingCustomers] = useState(false);

  // 24/7 Cloud WhatsApp Master status (Shared with Invoice module)
  const [cloudWaStatus, setCloudWaStatus] = useState({
    status: 'DISCONNECTED',
    phone: '',
    name: '',
    qrCode: null,
    isReady: false
  });
  const [openCloudQrDialog, setOpenCloudQrDialog] = useState(false);
  const [reconnectingCloudWa, setReconnectingCloudWa] = useState(false);

  const fetchIntegrations = async () => {
    try {
      const res = await axios.get(`${API_BASE_URL}/api/marketing/integrations`);
      const data = res?.data?.integrations;
      if (data) {
        setIntegrations(data);
        setManualForm((prev) => ({
          ...prev,
          facebookPageId: data.facebook?.pageId || '',
          facebookPageName: data.facebook?.pageName || '',
          instagramUserId: data.instagram?.igUserId || '',
          instagramUsername: data.instagram?.username || '',
          pageAccessToken: '',
          whatsappSenderPhone: data.whatsapp?.senderPhone || '',
          smtpEnabled: Boolean(data.smtp?.enabled),
          smtpHost: data.smtp?.host || '',
          smtpPort: String(data.smtp?.port || 587),
          smtpSecure: Boolean(data.smtp?.secure),
          smtpUser: data.smtp?.user || '',
          smtpPass: '',
          smtpFromName: data.smtp?.fromName || '',
          smtpFromEmail: data.smtp?.fromEmail || '',
          smtpReplyToEmail: data.smtp?.replyToEmail || '',
        }));
        // Uncheck unconnected social platforms for non-default tenants
        if (!data.isDefaultTenant) {
          setTargetPlatforms((prev) => ({
            ...prev,
            facebook: Boolean(data.facebook?.connected),
            instagram: Boolean(data.instagram?.connected),
          }));
        }
      }
    } catch (err) {
      console.warn('[Marketing] Integrations fetch warning:', err?.message || err);
    }
  };

  useEffect(() => {
    fetchIntegrations();
    const onOAuthMessage = (event) => {
      if (event?.data?.type === 'META_OAUTH_CONNECTED') {
        toast.success('Facebook & Instagram accounts connected!');
        fetchIntegrations();
        setConnectModalOpen(false);
      }
    };
    window.addEventListener('message', onOAuthMessage);
    return () => window.removeEventListener('message', onOAuthMessage);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleStartMetaOAuth = async () => {
    setStartingOAuth(true);
    try {
      const res = await axios.get(`${API_BASE_URL}/api/marketing/oauth/meta/start`);
      if (res?.data?.success && res?.data?.authUrl) {
        window.open(res.data.authUrl, 'MetaOAuthPopup', 'width=640,height=720');
      } else {
        toast.info(res?.data?.error || 'Meta OAuth is not configured on this server. Use Manual Entry tab instead.');
        setConnectTab('manual');
      }
    } catch (err) {
      toast.info(err.response?.data?.error || 'Meta OAuth is not configured on this server. Use Manual Entry tab instead.');
      setConnectTab('manual');
    } finally {
      setStartingOAuth(false);
    }
  };

  const handleSaveManualIntegrations = async () => {
    setSavingIntegration(true);
    try {
      const payload = {
        facebook: {
          pageId: manualForm.facebookPageId.trim(),
          pageName: manualForm.facebookPageName.trim(),
          accessToken: manualForm.pageAccessToken.trim() || undefined,
        },
        instagram: {
          igUserId: manualForm.instagramUserId.trim(),
          username: manualForm.instagramUsername.trim().replace(/^@/, ''),
          accessToken: manualForm.pageAccessToken.trim() || undefined,
        },
        whatsapp: {
          senderPhone: manualForm.whatsappSenderPhone.trim(),
        },
        smtpConfig: {
          enabled: Boolean(manualForm.smtpEnabled),
          host: manualForm.smtpHost.trim(),
          port: Number(manualForm.smtpPort) || 587,
          secure: Boolean(manualForm.smtpSecure),
          user: manualForm.smtpUser.trim(),
          pass: manualForm.smtpPass || undefined,
          fromName: manualForm.smtpFromName.trim(),
          fromEmail: manualForm.smtpFromEmail.trim(),
          replyToEmail: manualForm.smtpReplyToEmail.trim(),
        },
      };
      const res = await axios.put(`${API_BASE_URL}/api/marketing/integrations/manual`, payload);
      if (res?.data?.success && res?.data?.integrations) {
        setIntegrations(res.data.integrations);
        setManualForm((prev) => ({ ...prev, pageAccessToken: '', smtpPass: '' }));
        toast.success('Connected accounts & integration settings saved securely.');
        setConnectModalOpen(false);
      }
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to save integration settings.');
    } finally {
      setSavingIntegration(false);
    }
  };

  const handleDisconnectChannel = async (channel) => {
    setSavingIntegration(true);
    try {
      const res = await axios.put(`${API_BASE_URL}/api/marketing/integrations/manual`, { disconnect: channel });
      const updated = res?.data?.integrations || res?.data?.data;
      if (res?.data?.success && updated) {
        setIntegrations(updated);
        toast.info(`${channel.charAt(0).toUpperCase() + channel.slice(1)} account disconnected.`);
      }
    } catch (err) {
      toast.error(err.response?.data?.error || `Failed to disconnect ${channel}.`);
    } finally {
      setSavingIntegration(false);
    }
  };

  const fetchCloudWaStatus = async () => {
    try {
      const res = await axios.get(`${ENDPOINT_URL}/invoice-whatsapp/cloud-status`).catch(() =>
        axios.get(`${API_BASE_URL}/api/invoice-whatsapp/cloud-status`)
      );
      if (res?.data?.success) {
        setCloudWaStatus(res.data);
      }
    } catch (err) {
      console.warn('[Marketing] Cloud WhatsApp status fetch warning:', err);
    }
  };

  useEffect(() => {
    fetchCloudWaStatus();
    const interval = setInterval(fetchCloudWaStatus, openCloudQrDialog ? 4000 : 15000);
    return () => clearInterval(interval);
  }, [openCloudQrDialog]);

  const handleCloudWaReconnect = async () => {
    setReconnectingCloudWa(true);
    try {
      const res = await axios.post(`${ENDPOINT_URL}/invoice-whatsapp/cloud-reconnect`).catch(() =>
        axios.post(`${API_BASE_URL}/api/invoice-whatsapp/cloud-reconnect`)
      );
      if (res?.data?.success) {
        setCloudWaStatus(res.data);
        toast.info('Cloud WhatsApp reconnect requested. If QR code appears, scan it with your phone.');
      }
    } catch (err) {
      toast.error('Failed to reconnect Cloud WhatsApp: ' + err.message);
    } finally {
      setReconnectingCloudWa(false);
    }
  };

  // Convert SVG flyer preview to PNG data URL for WhatsApp & Facebook raster compatibility
  const convertSvgToPngDataUrl = async (dataUrl) => {
    if (!dataUrl || typeof dataUrl !== 'string' || !dataUrl.startsWith('data:image/svg+xml')) return dataUrl;
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        try {
          const canvas = document.createElement('canvas');
          canvas.width = 1080;
          canvas.height = 1080;
          const ctx = canvas.getContext('2d');
          ctx.fillStyle = '#0f172a';
          ctx.fillRect(0, 0, 1080, 1080);
          ctx.drawImage(img, 0, 0, 1080, 1080);
          resolve(canvas.toDataURL('image/png'));
        } catch (err) {
          console.warn('[Marketing] Canvas conversion note:', err);
          resolve(dataUrl);
        }
      };
      img.onerror = () => resolve(dataUrl);
      img.src = dataUrl;
    });
  };

  const getCustomerPhone = (c) => {
    if (!c) return '';
    const candidates = [
      c?.customerCompanyPhone,
      c?.customerPhone,
      c?.phone,
      c?.telephone,
      c?.mobile,
      c?.contactPhone,
      c?.tel,
      c?.whatsapp,
    ];
    for (const p of candidates) {
      if (!p) continue;
      const str = String(p).trim();
      if (!str) continue;
      const parts = str.split(/[/,;\n]+/);
      for (const part of parts) {
        const d = part.replace(/[^0-9]/g, '');
        if (d.length >= 7 && d.length <= 16) return part.trim();
      }
      const digits = str.replace(/[^0-9]/g, '');
      if (digits.length >= 7 && digits.length <= 16) return str;
    }
    return '';
  };

  const customersWithPhone = useMemo(
    () => (customers || []).filter((c) => Boolean(getCustomerPhone(c))),
    [customers]
  );

  const savedRecipients = useMemo(
    () => customersWithPhone.filter((c) => savedRecipientIds.includes(String(c._id))),
    [customersWithPhone, savedRecipientIds]
  );

  const reloadCustomers = async () => {
    setRefreshingCustomers(true);
    try {
      const res = await axios.get(`${ENDPOINT_URL}/customer?_t=${Date.now()}`);
      const list = res.data?.data || [];
      setCustomers(list);
      toast.success(`Refreshed ${list.length} customers from database.`);
    } catch (err) {
      console.error('Refresh customers error:', err);
      toast.error('Failed to refresh customer list.');
    } finally {
      setRefreshingCustomers(false);
    }
  };

  const pickerFiltered = useMemo(() => {
    const q = pickerSearch.trim().toLowerCase();

    let list = customers || [];
    if (!q) {
      if (pickerTab === 'withPhone') {
        list = customersWithPhone;
      } else if (pickerTab === 'selected') {
        list = (customers || []).filter((c) => pickerSelection.includes(String(c._id)));
      }
    } else {
      // When searching, search across ALL customers in DB so no customer is ever hidden!
      list = (customers || []).filter((c) => {
        const phone = getCustomerPhone(c);
        const name1 = c.Customer || '';
        const name2 = c.customerFullName || '';
        const name3 = `${c.customerFirstName || ''} ${c.customerLastName || ''}`;
        const comp = c.companyName || '';
        const raw1 = c.customerPhone || '';
        const raw2 = c.customerCompanyPhone || '';
        const allText = `${name1} ${name2} ${name3} ${comp} ${phone} ${raw1} ${raw2}`.toLowerCase();
        return allText.includes(q);
      });
    }

    return list
      .slice()
      .sort((a, b) => {
        const nameA = String(a.Customer || a.customerFullName || a.companyName || '').trim();
        const nameB = String(b.Customer || b.customerFullName || b.companyName || '').trim();
        return nameA.localeCompare(nameB);
      });
  }, [customers, customersWithPhone, pickerSearch, pickerTab, pickerSelection]);

  const marketingHeaders = () => ({
    'x-user-name': user?.data?.userName || '',
    'x-user-id': user?.data?.id || localStorage.getItem('user') || '',
  });

  const openRecipientPicker = () => {
    if (customers.length === 0) {
      reloadCustomers();
    }
    setPickerSelection(savedRecipientIds.filter((id) => (customers || []).some((c) => String(c._id) === id)));
    setPickerSearch('');
    setPickerTab('withPhone');
    setPickerOpen(true);
  };

  const togglePickerCustomer = (id) => {
    const sid = String(id);
    setPickerSelection((prev) => (prev.includes(sid) ? prev.filter((x) => x !== sid) : [...prev, sid]));
  };

  const saveRecipientList = async () => {
    setSavingList(true);
    try {
      const ids = pickerSelection.map(String);
      await axios.put(
        `${API_BASE_URL}/api/marketing/recipients`,
        { customerIds: ids, userName: user?.data?.userName || '' },
        { headers: marketingHeaders() }
      );
      setSavedRecipientIds(ids);
      setIncludeSavedList(ids.length > 0);
      setPickerOpen(false);
      toast.success(`WhatsApp recipients list saved (${ids.length} customers).`);
    } catch (err) {
      console.error('Save recipients failed:', err);
      toast.error(err.response?.data?.error || 'Failed to save recipients list.');
    } finally {
      setSavingList(false);
    }
  };

  // Builds the comma separated WhatsApp recipients: company sender number first if configured.
  const buildWhatsappNumbers = () => {
    if (!targetPlatforms.whatsapp) return '';
    const list = [];
    if (selfWhatsappNumber) list.push(selfWhatsappNumber.replace(/\s+/g, ''));
    if (whatsappNumber.trim()) list.push(whatsappNumber.trim());
    if (includeSavedList) savedRecipients.forEach((c) => list.push(getCustomerPhone(c)));
    return list.join(',');
  };

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast.warning('Please select an image file (PNG, JPG, WEBP).');
      return;
    }
    if (file.size > 15 * 1024 * 1024) {
      toast.warning('Image size should be under 15MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = (uploadEvent) => {
      setProductImage(uploadEvent.target.result);
      setProductImageName(file.name);
      setPreviewGenerated(false);
      setResult(null);
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveImage = () => {
    setProductImage(null);
    setProductImageName('');
    setPreviewGenerated(false);
    setResult(null);
  };

  // Access Permission Verification
  const [hasAccess, setHasAccess] = useState(true);
  const [loadingPermission, setLoadingPermission] = useState(true);

  useEffect(() => {
    const storesUserId = localStorage.getItem('user');
    const fetchUserAndAccess = async () => {
      if (!storesUserId) {
        navigate('/');
        return;
      }

      try {
        const resUser = await axios.get(`${ENDPOINT_URL}/get-employeeuser/${storesUserId}`);
        const name = resUser.data.data.employeeName;
        const role = resUser.data.data.role;
        const id = resUser.data.data._id;
        dispatch(setUser({ userName: name, role, id }));

        // Master bypass for GG
        if (name === 'GG') {
          setHasAccess(true);
          setLoadingPermission(false);
          return;
        }

        // Check GrantAccess permissions
        const resAccess = await cachedGet(`${ENDPOINT_URL}/grantAccess`);
        const userAccess = resAccess?.data?.data?.find((row) => row.userID === id);

        const isMarketingGranted = Boolean(
          userAccess?.marketing ||
          (Array.isArray(userAccess?.modules) &&
            userAccess.modules.some(
              (m) => String(m.moduleName).toLowerCase() === 'marketing' && (m.access?.readM || m.access?.createM)
            ))
        );

        setHasAccess(isMarketingGranted);
      } catch (err) {
        console.error('Error verifying marketing permissions:', err);
        setHasAccess(false);
      } finally {
        setLoadingPermission(false);
      }
    };

    fetchUserAndAccess();
  }, [dispatch, navigate]);

  // Load customers (phone source) and the saved WhatsApp recipients list
  useEffect(() => {
    if (loadingPermission || !hasAccess || !user?.data?.userName) return;
    let cancelled = false;
    (async () => {
      try {
        const resCustomers = await axios.get(`${ENDPOINT_URL}/customer?_t=${Date.now()}`);
        if (!cancelled) setCustomers(resCustomers?.data?.data || []);
      } catch (err) {
        console.warn('[Marketing] Could not load customers:', err.message);
      }
      try {
        const resSaved = await axios.get(`${API_BASE_URL}/api/marketing/recipients`, { headers: marketingHeaders() });
        if (!cancelled) {
          const ids = (resSaved.data?.customerIds || []).map(String);
          setSavedRecipientIds(ids);
          setIncludeSavedList(ids.length > 0);
        }
      } catch (err) {
        console.warn('[Marketing] Could not load saved recipients:', err.message);
      }
    })();
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loadingPermission, hasAccess, user?.data?.userName]);

  const handleLogout = () => {
    localStorage.removeItem('user');
    dispatch(setUser(null));
    navigate('/');
  };

  const handleGeneratePreview = async (e) => {
    if (e && e.preventDefault) e.preventDefault();

    if (!brief.trim()) {
      toast.warning('Please enter a promotional brief first.');
      return;
    }

    setLoadingPreview(true);
    setErrorMessage('');
    setResult(null);
    setPreviewGenerated(false);

    const payload = {
      brief: brief.trim(),
      whatsappNumber: buildWhatsappNumbers(),
      productImage: productImage || uploadedImages[0]?.dataUrl || null,
      productImages: uploadedImages.map((img) => img.dataUrl),
      hasVideoClips: uploadedVideos.length > 0,
      referenceUrl: referenceUrl.trim(),
      creativeDirection: creativeDirection.trim(),
      theme,
      designMode: isFullFlyer ? 'studio' : designMode,
      aspect: uploadedVideos.length > 0 ? 'reel' : flyerAspect,
      isFullFlyer,
      previewOnly: true,
      customSlogan: customSlogan.trim(),
      platforms: {
        facebook: targetPlatforms.facebook,
        whatsapp: targetPlatforms.whatsapp,
        instagram: targetPlatforms.instagram,
      },
      userId: user?.data?.id || localStorage.getItem('user'),
      userName: user?.data?.userName || '',
    };

    try {
      let resData = null;

      // Primary Channel: Railway Cloud API (universal preview engine + Nairobi Studio AI Design)
      try {
        const res = await axios.post(`${API_BASE_URL}/api/marketing/publish`, payload, {
          timeout: designMode === 'nairobi_ai' ? 65000 : 35000,
        });
        if (res.data && res.data.success) {
          resData = res.data;
        }
      } catch (cloudErr) {
        console.warn('[Marketing] Cloud preview note, checking local fallback:', cloudErr.response?.data?.error || cloudErr.message);
      }

      // Secondary Fallback: Electron local IPC
      if (!resData && window.electron && typeof window.electron.runMarketing === 'function') {
        try {
          console.log('[Marketing] Generating preview via Electron local IPC...');
          const ipcRes = await window.electron.runMarketing(payload);
          if (ipcRes && ipcRes.success) {
            resData = ipcRes;
          }
        } catch (ipcErr) {
          console.warn('[Marketing] Electron IPC preview error:', ipcErr);
        }
      }

      // Tertiary Fallback: Local daemon if active on port 5055
      if (!resData) {
        try {
          const localRes = await axios.post('http://127.0.0.1:5055/publish', payload, { timeout: 10000 });
          if (localRes.data && localRes.data.success) {
            resData = localRes.data;
          }
        } catch (_) {}
      }

      if (resData && resData.success) {
        setResult(resData);
        setPreviewGenerated(true);
        toast.success('🎨 Flyer preview generated! Review the card and click "Approve & Publish" when ready.');
      } else {
        const err = resData?.error || 'Preview generation failed.';
        setErrorMessage(err);
        toast.error(err);
        if (resData) setResult(resData);
      }
    } catch (err) {
      console.error('Marketing preview failed:', err);
      const serverErr = err.response?.data?.error || err.message || 'Failed to generate flyer preview.';
      setErrorMessage(serverErr);
      toast.error(serverErr);
    } finally {
      setLoadingPreview(false);
    }
  };

  const handleApproveAndPublish = async () => {
    if (!targetPlatforms.facebook && !targetPlatforms.whatsapp && !targetPlatforms.instagram) {
      toast.warning('Please select at least one target dispatch platform.');
      return;
    }

    const externalCount = buildWhatsappNumbers().split(',').filter(Boolean).length - 1;
    if (targetPlatforms.whatsapp && externalCount > 0) {
      const ok = await confirmAction(
        `The flyer will be sent on WhatsApp to Global Gate plus up to ${externalCount} other number(s), one by one with a 8-20 second pause between messages (this can take several minutes).\n\nContinue?`
      );
      if (!ok) return;
    }

    setLoadingPublish(true);
    setErrorMessage('');

    let exportFlyerImage = result?.flyerBase64 || productImage || uploadedImages[0]?.dataUrl || null;
    // Rule 266: Capture stillContainerRef (which includes the locked Global Gate Brand Stamp overlay)
    // for both Nairobi Studio AI flyers and Classic Studio flyers so branding is always razor-sharp and typo-free.
    if (!isFullFlyer && stillContainerRef.current) {
      try {
        exportFlyerImage = await toPng(stillContainerRef.current, {
          width: 1080,
          height: flyerAspect === 'reel' ? 1920 : 1080,
          pixelRatio: 1,
          cacheBust: true,
          skipFonts: true,
        });
      } catch (pngErr) {
        console.warn('[Marketing] Remotion studio PNG capture fallback:', pngErr);
      }
    }
    if (exportFlyerImage && typeof exportFlyerImage === 'string' && exportFlyerImage.startsWith('data:image/svg+xml')) {
      try {
        exportFlyerImage = await convertSvgToPngDataUrl(exportFlyerImage);
      } catch (_) {}
    }

    const payload = {
      brief: brief.trim(),
      whatsappNumber: buildWhatsappNumbers(),
      productImage: productImage || uploadedImages[0]?.dataUrl || null,
      productImages: uploadedImages.map((img) => img.dataUrl),
      flyerImage: exportFlyerImage,
      referenceUrl: referenceUrl.trim(),
      creativeDirection: creativeDirection.trim(),
      theme,
      designMode: isFullFlyer ? 'studio' : (result?.designMode || designMode),
      aspect: flyerAspect,
      captions: result?.copy?.captions || null,
      isFullFlyer,
      previewOnly: false,
      customSlogan: customSlogan.trim(),
      platforms: {
        facebook: targetPlatforms.facebook,
        whatsapp: targetPlatforms.whatsapp,
        instagram: targetPlatforms.instagram,
      },
      userId: user?.data?.id || localStorage.getItem('user'),
      userName: user?.data?.userName || '',
    };

    try {
      let resData = null;

      // Primary Channel: Railway Cloud API (where 24/7 Cloud WhatsApp Master is connected for all users)
      try {
        const cloudRes = await axios.post(`${API_BASE_URL}/api/marketing/publish`, payload, {
          timeout: 120000 + Math.max(0, (payload.whatsappNumber.match(/,/g) || []).length) * 35000
        });
        if (cloudRes.data && (cloudRes.data.success || cloudRes.data.facebook || cloudRes.data.whatsapp || cloudRes.data.instagram)) {
          resData = cloudRes.data;
        }
      } catch (cloudErr) {
        console.warn('[Marketing] Cloud dispatch attempt note:', cloudErr.response?.data?.error || cloudErr.message);
      }

      // Secondary Fallback: Electron local agent IPC if cloud request had network connection failure
      if (!resData && window.electron && typeof window.electron.runMarketing === 'function') {
        try {
          console.log('[Marketing] Falling back to Electron local agent IPC...');
          const ipcRes = await window.electron.runMarketing(payload);
          if (ipcRes && ipcRes.success) {
            resData = ipcRes;
          }
        } catch (ipcErr) {
          console.warn('[Marketing] Electron IPC error:', ipcErr);
        }
      }

      // Tertiary Fallback: Local daemon if active on port 5055
      if (!resData) {
        try {
          const localRes = await axios.post('http://127.0.0.1:5055/publish', payload, { timeout: 15000 });
          if (localRes.data && localRes.data.success) {
            resData = localRes.data;
          }
        } catch (_) {}
      }

      if (resData && resData.success) {
        setResult(resData);
        const fbOk = resData.facebook?.success;
        const waOk = resData.whatsapp?.success;
        const igOk = resData.instagram?.success;

        const successChannels = [];
        if (fbOk) successChannels.push('Facebook');
        if (waOk) successChannels.push('WhatsApp');
        if (igOk) successChannels.push('Instagram');

        if (successChannels.length > 0) {
          toast.success(`🎉 Flyer successfully dispatched to ${successChannels.join(' & ')}!`);
        } else {
          toast.info('Publishing completed. Check platform statuses on the right.');
        }
      } else {
        const err = resData?.error || 'Campaign execution returned an error.';
        setErrorMessage(err);
        toast.error(err);
        if (resData) setResult(resData);
      }
    } catch (err) {
      console.error('Marketing publish failed:', err);
      const serverErr = err.response?.data?.error || err.message || 'Failed to connect to marketing agent.';
      setErrorMessage(serverErr);
      toast.error(serverErr);
    } finally {
      setLoadingPublish(false);
    }
  };

  if (loadingPermission) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', backgroundColor: '#f4f6f8' }}>
        <CircularProgress />
      </Box>
    );
  }

  if (!hasAccess) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', p: 3, backgroundColor: '#f4f6f8' }}>
        <Paper sx={{ p: 4, maxWidth: 500, textAlign: 'center', borderRadius: 2 }}>
          <ErrorOutlineIcon color="error" sx={{ fontSize: 60, mb: 2 }} />
          <Typography variant="h5" sx={{ fontWeight: 700, mb: 1, color: '#1e293b' }}>
            Access Restricted
          </Typography>
          <Typography variant="body1" sx={{ color: '#64748b', mb: 3 }}>
            You do not have permission to access the Marketing module. Please contact the CEO or system administrator (GG) to grant you access.
          </Typography>
          <Button variant="contained" onClick={() => navigate('/AdminHome')} sx={{ backgroundColor: '#30368a' }}>
            Return to Dashboard
          </Button>
        </Paper>
      </Box>
    );
  }

  return (
    <Box sx={{ display: 'flex' }}>
      <CssBaseline />
      <AppBar position="absolute" open={sideBar} sx={{ backgroundColor: '#202a5a' }}>
        <Toolbar sx={{ pr: '24px' }}>
          <IconButton
            edge="start"
            color="inherit"
            aria-label="open drawer"
            onClick={toggleDrawer}
            sx={{ marginRight: '36px', ...(sideBar && { display: 'none' }) }}
          >
            <MenuIcon />
          </IconButton>
          <CampaignIcon sx={{ mr: 1.5, fontSize: 28 }} />
          <Typography component="h1" variant="h6" color="inherit" noWrap sx={{ flexGrow: 1, fontWeight: 600 }}>
            Marketing Campaign & Flyer Publisher
          </Typography>
          <NotificationVIewInfo />
          <MessageAdminView name={user?.data?.userName || ''} role={user?.data?.role || ''} />
          <IconButton color="inherit" onClick={handleLogout}>
            <Logout style={{ color: 'white' }} />
          </IconButton>
        </Toolbar>
      </AppBar>

      <Drawer variant="permanent" open={sideBar} onMouseEnter={() => setSideBar(true)} onMouseLeave={() => setSideBar(false)}>
        <Toolbar sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', px: [1] }}>
          <IconButton onClick={toggleDrawer}>
            <ChevronLeftIcon />
          </IconButton>
        </Toolbar>
        <Divider />
        <List sx={{ height: '700px' }}>
          <SidebarDashE2 />
        </List>
      </Drawer>

      <Box
        component="main"
        sx={{
          backgroundColor: (theme) =>
            theme.palette.mode === 'light' ? theme.palette.grey[100] : theme.palette.grey[900],
          flexGrow: 1,
          height: '100vh',
          overflow: 'auto',
          pt: 10,
          pb: 6,
          px: { xs: 2, sm: 4 }
        }}
      >
        <Container maxWidth="lg">
          <Box sx={{ mb: 3 }}>
            <Typography variant="h4" sx={{ fontWeight: 700, color: '#1e293b', mb: 0.5 }}>
              📢 Social Marketing & Flyer Generator
            </Typography>
            <Typography variant="body1" sx={{ color: '#64748b' }}>
              Create branded promotional flyers with AI-assisted copy and instantly dispatch to Facebook Page and WhatsApp.
            </Typography>
          </Box>

          {errorMessage && (
            <Alert severity="error" sx={{ mb: 3 }} onClose={() => setErrorMessage('')}>
              {errorMessage}
            </Alert>
          )}

          <Grid container spacing={3}>
            {/* Input Form Column */}
            <Grid item xs={12} md={7}>
              <Card sx={{ borderRadius: 2, boxShadow: '0 4px 12px rgba(0,0,0,0.06)' }}>
                <CardContent sx={{ p: 3 }}>
                  <Typography variant="h6" sx={{ fontWeight: 600, color: '#202a5a', mb: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
                    <AutoAwesomeIcon color="warning" /> Campaign Brief & Details
                  </Typography>

                  <Box component="form" onSubmit={handleGeneratePreview}>
                    <Typography variant="subtitle2" sx={{ fontWeight: 600, color: '#475569', mb: 1 }}>
                      Promotional Brief / Offer Description *
                    </Typography>
                    <TextField
                      fullWidth
                      multiline
                      rows={4}
                      placeholder="Enter your promotional brief or offer details..."
                      value={brief}
                      onChange={(e) => {
                        setBrief(e.target.value);
                        setPreviewGenerated(false);
                        setResult(null);
                      }}
                      disabled={loadingPreview || loadingPublish}
                      required
                      sx={{ mb: 2.5, backgroundColor: '#ffffff' }}
                    />

                    {/* Flyer Mode Toggle & Architectural Theme Selector */}
                    <Box sx={{ mb: 2.5, p: 2, backgroundColor: '#f8fafc', borderRadius: 2, border: '1px solid #e2e8f0' }}>
                      <FormControlLabel
                        control={
                          <Checkbox
                            checked={isFullFlyer}
                            onChange={(e) => {
                              setIsFullFlyer(e.target.checked);
                              setPreviewGenerated(false);
                              setResult(null);
                            }}
                            sx={{ color: '#f59e0b', '&.Mui-checked': { color: '#f59e0b' } }}
                          />
                        }
                        label={
                          <Box>
                            <Typography variant="body2" sx={{ fontWeight: 700, color: '#0f172a' }}>
                              🎨 Ready-Made Flyer Mode
                            </Typography>
                            <Typography variant="caption" sx={{ color: '#64748b' }}>
                              When enabled, your uploaded image is published 100% full-bleed directly without re-compositing.
                            </Typography>
                          </Box>
                        }
                        sx={{ alignItems: 'flex-start', mb: isFullFlyer ? 0 : 1.5 }}
                      />

                      {!isFullFlyer && (
                        <Box sx={{ mt: 1.5, mb: 1 }}>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5, p: 1.25, bgcolor: '#f8fafc', borderRadius: 2, border: '1px solid #e2e8f0', flexWrap: 'wrap' }}>
                            <Typography variant="body2" sx={{ fontWeight: 700, color: '#1e293b', mr: 0.5 }}>
                              🎨 Design Engine:
                            </Typography>
                            <Chip
                              label="✨ Generate with Nairobi Studio (AI Design)"
                              size="small"
                              clickable
                              onClick={() => {
                                setDesignMode('nairobi_ai');
                                setPreviewGenerated(false);
                                setResult(null);
                              }}
                              sx={{
                                fontWeight: 700,
                                bgcolor: designMode === 'nairobi_ai' ? '#4f46e5' : '#e2e8f0',
                                color: designMode === 'nairobi_ai' ? '#ffffff' : '#334155',
                                '&:hover': { bgcolor: designMode === 'nairobi_ai' ? '#4338ca' : '#cbd5e1' },
                              }}
                            />
                            <Chip
                              label="📐 Classic Studio Template"
                              size="small"
                              clickable
                              onClick={() => {
                                setDesignMode('studio');
                                setPreviewGenerated(false);
                                setResult(null);
                              }}
                              sx={{
                                fontWeight: 700,
                                bgcolor: designMode === 'studio' ? '#0f172a' : '#e2e8f0',
                                color: designMode === 'studio' ? '#f8fafc' : '#334155',
                                '&:hover': { bgcolor: designMode === 'studio' ? '#1e293b' : '#cbd5e1' },
                              }}
                            />
                            <Typography variant="caption" sx={{ color: '#475569', width: '100%', mt: 0.25 }}>
                              {designMode === 'nairobi_ai'
                                ? 'Nairobi Studio (nairobi-marketing) generates a bespoke AI visual flyer matching your exact brief + tailored captions for Facebook Page, Instagram & WhatsApp.'
                                : 'Uses the classic Remotion commercial studio template layout.'}
                            </Typography>
                          </Box>

                          <TextField
                            fullWidth
                            size="small"
                            label="Custom Slogan / Tagline (Optional)"
                            placeholder="Leave blank to automatically generate smart slogan from brief..."
                            value={customSlogan}
                            onChange={(e) => {
                              setCustomSlogan(e.target.value);
                              setPreviewGenerated(false);
                              setResult(null);
                            }}
                            helperText="Overrides the default banner text. If left blank, the AI will generate a tailored commercial slogan."
                            sx={{ mb: 1.5 }}
                          />

                          {designMode === 'nairobi_ai' && (
                            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                              <TextField
                                fullWidth
                                size="small"
                                label="Reference Link URL (Optional — Match Layout, Palette & Mood)"
                                placeholder="https://... (paste any post, ad, or landing page URL for Nairobi Studio to match)"
                                value={referenceUrl}
                                onChange={(e) => {
                                  setReferenceUrl(e.target.value);
                                  setPreviewGenerated(false);
                                  setResult(null);
                                }}
                                disabled={loadingPreview || loadingPublish}
                                InputProps={{ startAdornment: <LinkIcon sx={{ color: '#64748b', mr: 1, fontSize: 18 }} /> }}
                              />
                              <TextField
                                fullWidth
                                size="small"
                                multiline
                                rows={2}
                                label="Creative Direction (Optional — Style Instructions for Nairobi Studio)"
                                placeholder='e.g. "Make it look like this link using my AC unit photos, bold gold accents, and promo badge"'
                                value={creativeDirection}
                                onChange={(e) => {
                                  setCreativeDirection(e.target.value);
                                  setPreviewGenerated(false);
                                  setResult(null);
                                }}
                                disabled={loadingPreview || loadingPublish}
                              />
                            </Box>
                          )}
                        </Box>
                      )}
                    </Box>

                    {/* Multi-Asset Photo & Video Uploader (Up to 8 Photos/Clips + Beat-Drop Showcase Controls + Custom Audio) */}
                    <Box sx={{ mb: 2.5 }}>
                      {!isFullFlyer && (
                        <Box sx={{ mb: 2, p: 1.5, bgcolor: '#f8fafc', borderRadius: 2, border: '1px solid #e2e8f0' }}>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap', mb: 1 }}>
                            <Typography variant="body2" sx={{ fontWeight: 700, color: '#1e293b' }}>
                              🎬 Reel Style:
                            </Typography>
                            <Chip
                              label="Standard Promo"
                              size="small"
                              clickable
                              onClick={() => setReelStyle('standard')}
                              sx={{
                                fontWeight: 700,
                                bgcolor: reelStyle === 'standard' ? '#0f172a' : '#e2e8f0',
                                color: reelStyle === 'standard' ? '#ffffff' : '#334155',
                              }}
                            />
                            <Chip
                              label="🔥 Beat-Drop Showcase (Before → After)"
                              size="small"
                              clickable
                              onClick={() => {
                                setReelStyle('beat_drop');
                                setFlyerAspect('reel');
                              }}
                              sx={{
                                fontWeight: 700,
                                bgcolor: reelStyle === 'beat_drop' ? '#d97706' : '#e2e8f0',
                                color: reelStyle === 'beat_drop' ? '#ffffff' : '#334155',
                              }}
                            />
                          </Box>

                          {reelStyle === 'beat_drop' && (
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap', mt: 1 }}>
                              <TextField
                                size="small"
                                type="number"
                                label="Beat-Drop Offset (sec)"
                                value={beatDropOffsetSec}
                                onChange={(e) => setBeatDropOffsetSec(e.target.value)}
                                inputProps={{ min: 1, max: 12, step: 0.5 }}
                                sx={{ width: 175, bgcolor: '#ffffff' }}
                              />
                              <Typography variant="caption" sx={{ color: '#475569', flex: 1 }}>
                                Intro hook (Clip 1, slow zoom 1.0→1.15) plays until the beat drop, then fast ~1.0s full-bleed cuts through your After clips/photos + clean 2s Brand Stamp end-card.
                              </Typography>
                            </Box>
                          )}

                          {/* Optional Background Music Upload (.mp3, .wav, .m4a) */}
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap', mt: 1.5, pt: 1.25, borderTop: '1px dashed #cbd5e1' }}>
                            <Button
                              component="label"
                              size="small"
                              variant="outlined"
                              disabled={loadingPreview || loadingPublish}
                              sx={{ textTransform: 'none', fontWeight: 700, borderColor: '#6366f1', color: '#4338ca' }}
                            >
                              🎵 Upload Background Music (.mp3 / .wav / .m4a)
                              <input
                                type="file"
                                accept="audio/mpeg,audio/mp3,audio/wav,audio/x-wav,audio/mp4,audio/x-m4a,.mp3,.wav,.m4a"
                                style={{ display: 'none' }}
                                onChange={(e) => {
                                  const file = e.target.files?.[0];
                                  if (!file) return;
                                  if (file.size > 15 * 1024 * 1024) {
                                    toast.warning('Audio file exceeds 15MB limit.');
                                    return;
                                  }
                                  const reader = new FileReader();
                                  reader.onload = () => {
                                    setCustomAudio({ name: file.name, dataUrl: reader.result });
                                    toast.success(`🎵 Background track loaded: ${file.name}`);
                                  };
                                  reader.readAsDataURL(file);
                                  e.target.value = '';
                                }}
                              />
                            </Button>
                            {customAudio ? (
                              <Chip
                                size="small"
                                label={`🎵 ${customAudio.name}`}
                                onDelete={() => setCustomAudio(null)}
                                sx={{ bgcolor: '#eef2ff', color: '#3730a3', fontWeight: 700 }}
                              />
                            ) : (
                              <Typography variant="caption" sx={{ color: '#64748b' }}>
                                Original audio on uploaded videos is automatically muted (volume=0).
                              </Typography>
                            )}
                          </Box>
                        </Box>
                      )}

                      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
                        <Typography variant="subtitle2" sx={{ fontWeight: 600, color: '#475569' }}>
                          {isFullFlyer
                            ? 'Ready-Made Flyer Graphic *'
                            : 'Multi-Image & Video Uploader (Up to 8 Photos/Clips with Before/After Labels & Trim)'}
                        </Typography>
                        {(productImage || uploadedImages.length > 0 || uploadedVideos.length > 0 || showcaseMedia.length > 0) && (
                          <Button
                            size="small"
                            color="error"
                            startIcon={<DeleteOutlineIcon />}
                            onClick={() => {
                              handleRemoveImage();
                              setUploadedImages([]);
                              setUploadedVideos([]);
                              setShowcaseMedia([]);
                            }}
                            disabled={loadingPreview || loadingPublish}
                            sx={{ textTransform: 'none', py: 0 }}
                          >
                            Clear Media
                          </Button>
                        )}
                      </Box>
                      <Box
                        component="label"
                        sx={{
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          justifyContent: 'center',
                          border: '2px dashed #cbd5e1',
                          borderRadius: 2,
                          p: 2,
                          cursor: 'pointer',
                          backgroundColor: '#f8fafc',
                          transition: 'all 0.2s ease',
                          '&:hover': {
                            borderColor: '#4f46e5',
                            backgroundColor: '#f1f5f9'
                          }
                        }}
                      >
                        <input
                          type="file"
                          multiple={!isFullFlyer}
                          accept={isFullFlyer ? 'image/*' : 'image/png,image/jpeg,image/webp,video/mp4,video/quicktime,video/webm'}
                          style={{ display: 'none' }}
                          onChange={(e) => {
                            const files = Array.from(e.target.files || []);
                            if (files.length === 0) return;
                            if (isFullFlyer) {
                              handleImageUpload(e);
                              return;
                            }
                            files.forEach((file) => {
                              const isVid = /^video\//i.test(file.type) || /\.(mp4|mov|webm)$/i.test(file.name);
                              const maxBytes = isVid ? 40 * 1024 * 1024 : 15 * 1024 * 1024;
                              if (file.size > maxBytes) {
                                toast.warning(`${file.name} exceeds ${isVid ? '40MB' : '15MB'} limit.`);
                                return;
                              }
                              const reader = new FileReader();
                              reader.onload = () => {
                                const dataUrl = reader.result;
                                const newId = `${Date.now()}-${Math.random()}`;
                                setShowcaseMedia((prev) => {
                                  if (prev.length >= 8) return prev;
                                  const defaultLabel = prev.length === 0 ? 'Before' : 'After';
                                  return [
                                    ...prev,
                                    {
                                      id: newId,
                                      type: isVid ? 'video' : 'image',
                                      name: file.name,
                                      dataUrl,
                                      mimeType: file.type,
                                      label: defaultLabel,
                                      startSec: '',
                                      endSec: '',
                                    },
                                  ].slice(0, 8);
                                });
                                if (isVid) {
                                  setUploadedVideos((prev) => [...prev, { id: newId, name: file.name, dataUrl, mimeType: file.type, startSec: '', endSec: '' }].slice(0, 8));
                                  setFlyerAspect('reel');
                                } else {
                                  setUploadedImages((prev) => {
                                    const next = [...prev, { id: newId, name: file.name, dataUrl }].slice(0, 8);
                                    if (!productImage) {
                                      setProductImage(dataUrl);
                                      setProductImageName(file.name);
                                    }
                                    return next;
                                  });
                                }
                                setPreviewGenerated(false);
                                setResult(null);
                              };
                              reader.readAsDataURL(file);
                            });
                            e.target.value = '';
                          }}
                          disabled={loadingPreview || loadingPublish}
                        />
                        <CloudUploadIcon sx={{ fontSize: 32, color: '#64748b', mb: 0.5 }} />
                        <Typography variant="body2" sx={{ fontWeight: 600, color: '#334155' }}>
                          {isFullFlyer
                            ? 'Click or Drag to Upload Finished Flyer'
                            : 'Click to Upload up to 8 Photos (.png/.jpg/.webp) or Video Clips (.mp4/.mov/.webm)'}
                        </Typography>
                        <Typography variant="caption" sx={{ color: '#94a3b8' }}>
                          {isFullFlyer
                            ? 'Full-size 1080x1080 flyer image (PNG, JPG, WEBP)'
                            : 'Tag each clip as Before / After / None and optionally trim Start/End seconds for Beat-Drop Reels'}
                        </Typography>
                      </Box>

                      {!isFullFlyer && showcaseMedia.length > 0 && (
                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, mt: 1.5 }}>
                          {showcaseMedia.map((item, idx) => (
                            <Box
                              key={item.id}
                              sx={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: 1.25,
                                p: 1,
                                borderRadius: 1.5,
                                border: '1px solid #cbd5e1',
                                bgcolor: '#ffffff',
                                flexWrap: 'wrap',
                              }}
                            >
                              <Box
                                sx={{
                                  width: 48,
                                  height: 48,
                                  borderRadius: 1,
                                  overflow: 'hidden',
                                  bgcolor: '#0f172a',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  flexShrink: 0,
                                }}
                              >
                                {item.type === 'video' ? (
                                  <Typography variant="caption" sx={{ color: '#fbbf24', fontWeight: 800 }}>
                                    VID #{idx + 1}
                                  </Typography>
                                ) : (
                                  <img
                                    src={normalizeImageSrc(item.dataUrl)}
                                    alt={item.name}
                                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                  />
                                )}
                              </Box>

                              <Box sx={{ minWidth: 110, flex: 1 }}>
                                <Typography variant="caption" sx={{ fontWeight: 700, color: '#0f172a', display: 'block' }} noWrap>
                                  {idx === 0 && reelStyle === 'beat_drop' ? '🎯 Hook · ' : `#${idx + 1} · `}{item.name}
                                </Typography>
                                <Box sx={{ display: 'flex', gap: 0.5, mt: 0.5 }}>
                                  {['Before', 'After', 'None'].map((lbl) => (
                                    <Chip
                                      key={lbl}
                                      size="small"
                                      label={lbl}
                                      clickable
                                      onClick={() => {
                                        setShowcaseMedia((prev) =>
                                          prev.map((m) => (m.id === item.id ? { ...m, label: lbl } : m))
                                        );
                                      }}
                                      sx={{
                                        height: 20,
                                        fontSize: '10.5px',
                                        fontWeight: 700,
                                        bgcolor: item.label === lbl ? (lbl === 'After' ? '#f59e0b' : '#1e293b') : '#f1f5f9',
                                        color: item.label === lbl ? '#ffffff' : '#475569',
                                      }}
                                    />
                                  ))}
                                </Box>
                              </Box>

                              {item.type === 'video' && (
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                                  <TextField
                                    size="small"
                                    type="number"
                                    label="Start (s)"
                                    value={item.startSec}
                                    onChange={(e) => {
                                      const val = e.target.value;
                                      setShowcaseMedia((prev) => prev.map((m) => (m.id === item.id ? { ...m, startSec: val } : m)));
                                      setUploadedVideos((prev) => prev.map((v) => (v.id === item.id ? { ...v, startSec: val } : v)));
                                    }}
                                    inputProps={{ min: 0, step: 0.5 }}
                                    sx={{ width: 82 }}
                                  />
                                  <TextField
                                    size="small"
                                    type="number"
                                    label="End (s)"
                                    value={item.endSec}
                                    onChange={(e) => {
                                      const val = e.target.value;
                                      setShowcaseMedia((prev) => prev.map((m) => (m.id === item.id ? { ...m, endSec: val } : m)));
                                      setUploadedVideos((prev) => prev.map((v) => (v.id === item.id ? { ...v, endSec: val } : v)));
                                    }}
                                    inputProps={{ min: 0, step: 0.5 }}
                                    sx={{ width: 82 }}
                                  />
                                </Box>
                              )}

                              <IconButton
                                size="small"
                                onClick={() => {
                                  setShowcaseMedia((prev) => prev.filter((x) => x.id !== item.id));
                                  setUploadedVideos((prev) => prev.filter((x) => x.id !== item.id));
                                  setUploadedImages((prev) => {
                                    const next = prev.filter((x) => x.id !== item.id);
                                    setProductImage(next[0]?.dataUrl || null);
                                    setProductImageName(next[0]?.name || '');
                                    return next;
                                  });
                                  setPreviewGenerated(false);
                                }}
                                sx={{ color: '#dc2626' }}
                              >
                                <CloseIcon fontSize="small" />
                              </IconButton>
                            </Box>
                          ))}
                        </Box>
                      )}

                      {isFullFlyer && productImage && (
                        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mt: 1.25 }}>
                          <Box
                            sx={{
                              position: 'relative',
                              width: 68,
                              height: 68,
                              borderRadius: 1.5,
                              border: '1px solid #cbd5e1',
                              overflow: 'hidden',
                              bgcolor: '#ffffff',
                            }}
                          >
                            <img
                              src={normalizeImageSrc(productImage)}
                              alt={productImageName || 'Flyer'}
                              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                            />
                          </Box>
                        </Box>
                      )}
                    </Box>

                    <Typography variant="subtitle2" sx={{ fontWeight: 600, color: '#475569', mb: 0.5 }}>
                      WhatsApp Recipients (Direct Message)
                    </Typography>
                    <Typography variant="caption" sx={{ color: '#64748b', display: 'block', mb: 1 }}>
                      {selfWhatsappNumber
                        ? `The flyer is sent via your connected WhatsApp line (${selfWhatsappNumber}). Optionally add one more number below and/or include your saved customers list. Messages go out one by one with a random 8-20 second pause (safety limit: ${50} external messages per day).`
                        : 'No automated WhatsApp line is connected yet. Connect your WhatsApp sender number in "Connect Accounts" or enter recipient numbers below to generate direct wa.me/ links.'}
                    </Typography>
                    <TextField
                      fullWidth
                      placeholder="Additional number (optional) e.g. +243 999 123 456"
                      value={whatsappNumber}
                      onChange={(e) => setWhatsappNumber(e.target.value)}
                      disabled={loadingPreview || loadingPublish}
                      sx={{ mb: 1.5, backgroundColor: '#ffffff' }}
                    />
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 1.5, mb: 2.5 }}>
                      <Button
                        variant="outlined"
                        startIcon={<WhatsAppIcon />}
                        onClick={openRecipientPicker}
                        disabled={loadingPreview || loadingPublish}
                        sx={{ textTransform: 'none', fontWeight: 600, color: '#128c7e', borderColor: '#128c7e' }}
                      >
                        Select Customers ({savedRecipients.length} saved)
                      </Button>
                      <FormControlLabel
                        control={
                          <Checkbox
                            checked={includeSavedList}
                            onChange={(e) => setIncludeSavedList(e.target.checked)}
                            disabled={loadingPreview || loadingPublish || savedRecipients.length === 0}
                            sx={{ color: '#25d366', '&.Mui-checked': { color: '#25d366' } }}
                          />
                        }
                        label={`Also send to saved list (${savedRecipients.length})`}
                      />
                    </Box>

                    <Dialog disableEnforceFocus disableRestoreFocus open={pickerOpen} onClose={() => setPickerOpen(false)} fullWidth maxWidth="sm">
                      <DialogTitle sx={{ fontWeight: 700, color: '#202a5a', display: 'flex', alignItems: 'center', justifyContent: 'space-between', pb: 1 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <span>Select WhatsApp Recipients</span>
                          <Chip size="small" label={`${customersWithPhone.length} with phone / ${customers.length} total`} sx={{ fontSize: '11px', height: 22 }} />
                        </Box>
                        <Tooltip title="Refresh customers list from database">
                          <span>
                            <IconButton size="small" onClick={reloadCustomers} disabled={refreshingCustomers} sx={{ color: '#202a5a' }}>
                              <RefreshIcon sx={{ animation: refreshingCustomers ? 'spin 1s linear infinite' : 'none', '@keyframes spin': { '0%': { transform: 'rotate(0deg)' }, '100%': { transform: 'rotate(360deg)' } } }} />
                            </IconButton>
                          </span>
                        </Tooltip>
                      </DialogTitle>
                      <DialogContent dividers>
                        <Box sx={{ display: 'flex', gap: 1, mb: 1.5, flexWrap: 'wrap' }}>
                          <Chip
                            label={`With Phone (${customersWithPhone.length})`}
                            size="small"
                            clickable
                            color={pickerTab === 'withPhone' && !pickerSearch ? 'primary' : 'default'}
                            variant={pickerTab === 'withPhone' && !pickerSearch ? 'filled' : 'outlined'}
                            onClick={() => { setPickerTab('withPhone'); setPickerSearch(''); }}
                          />
                          <Chip
                            label={`All Customers (${customers.length})`}
                            size="small"
                            clickable
                            color={pickerTab === 'all' && !pickerSearch ? 'primary' : 'default'}
                            variant={pickerTab === 'all' && !pickerSearch ? 'filled' : 'outlined'}
                            onClick={() => { setPickerTab('all'); setPickerSearch(''); }}
                          />
                          <Chip
                            label={`Selected (${pickerSelection.length})`}
                            size="small"
                            clickable
                            color={pickerTab === 'selected' && !pickerSearch ? 'success' : 'default'}
                            variant={pickerTab === 'selected' && !pickerSearch ? 'filled' : 'outlined'}
                            onClick={() => { setPickerTab('selected'); setPickerSearch(''); }}
                          />
                        </Box>
                        <TextField
                          fullWidth
                          size="small"
                          placeholder="Search customer name, company, or phone number..."
                          value={pickerSearch}
                          onChange={(e) => setPickerSearch(e.target.value)}
                          sx={{ mb: 1.5 }}
                          InputProps={{
                            endAdornment: pickerSearch ? (
                              <IconButton size="small" onClick={() => setPickerSearch('')}>
                                <CloseIcon fontSize="small" />
                              </IconButton>
                            ) : null
                          }}
                        />
                        <Box sx={{ display: 'flex', gap: 1, alignItems: 'center', mb: 1, flexWrap: 'wrap', justifyContent: 'space-between' }}>
                          <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                            <Chip label={`${pickerSelection.length} selected`} size="small" color="success" />
                            <Button
                              size="small"
                              onClick={() => {
                                const validIds = pickerFiltered.filter((c) => getCustomerPhone(c)).map((c) => String(c._id));
                                setPickerSelection((prev) => Array.from(new Set([...prev, ...validIds])));
                              }}
                            >
                              Select all valid shown
                            </Button>
                            <Button size="small" color="inherit" onClick={() => setPickerSelection([])}>
                              Clear all
                            </Button>
                          </Box>
                          <Typography variant="caption" sx={{ color: '#64748b', fontWeight: 600 }}>
                            {pickerFiltered.length} shown
                          </Typography>
                        </Box>
                        <Box sx={{ maxHeight: 380, overflowY: 'auto' }}>
                          {pickerFiltered.length === 0 && (
                            <Typography variant="body2" sx={{ color: '#64748b', p: 3, textAlign: 'center' }}>
                              {pickerSearch ? `No customers match "${pickerSearch}". Try clearing search or click "All Customers".` : 'No customers found.'}
                            </Typography>
                          )}
                          {pickerFiltered.map((c) => {
                            const phone = getCustomerPhone(c);
                            const hasPhone = Boolean(phone);
                            const isSelected = pickerSelection.includes(String(c._id));
                            return (
                              <Box
                                key={c._id}
                                sx={{
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'space-between',
                                  py: 0.6,
                                  px: 1,
                                  borderBottom: '1px solid #f1f5f9',
                                  backgroundColor: isSelected ? '#f0fdf4' : 'transparent',
                                  '&:hover': { backgroundColor: isSelected ? '#dcfce7' : '#f8fafc' }
                                }}
                              >
                                <FormControlLabel
                                  sx={{ flex: 1, mr: 0, m: 0 }}
                                  control={
                                    <Checkbox
                                      size="small"
                                      checked={isSelected}
                                      disabled={!hasPhone}
                                      onChange={() => togglePickerCustomer(c._id)}
                                    />
                                  }
                                  label={
                                    <Box sx={{ ml: 0.5 }}>
                                      <Typography variant="body2" sx={{ fontWeight: 600, color: hasPhone ? '#1e293b' : '#64748b' }}>
                                        {c.Customer || c.customerFullName || c.companyName || 'Unnamed'}
                                      </Typography>
                                      {hasPhone ? (
                                        <Typography variant="caption" sx={{ color: '#128c7e', fontWeight: 600 }}>
                                          {phone}
                                        </Typography>
                                      ) : (
                                        <Typography variant="caption" sx={{ color: '#d97706', fontStyle: 'italic' }}>
                                          No phone on file (add in Customer module)
                                        </Typography>
                                      )}
                                    </Box>
                                  }
                                />
                                {hasPhone && (
                                  <Chip
                                    size="small"
                                    label="WhatsApp Ready"
                                    variant="outlined"
                                    sx={{ fontSize: '10px', height: 20, color: '#128c7e', borderColor: '#86efac' }}
                                  />
                                )}
                              </Box>
                            );
                          })}
                        </Box>
                        <Typography variant="caption" sx={{ color: '#64748b', display: 'block', pt: 1, textAlign: 'center' }}>
                          Showing all {pickerFiltered.length} customers • {pickerSelection.length} selected for WhatsApp dispatch
                        </Typography>
                      </DialogContent>
                      <DialogActions>
                        <Button onClick={() => setPickerOpen(false)} color="inherit">Cancel</Button>
                        <Button
                          variant="contained"
                          onClick={saveRecipientList}
                          disabled={savingList}
                          sx={{ backgroundColor: '#128c7e', '&:hover': { backgroundColor: '#0e6e63' } }}
                        >
                          {savingList ? 'Saving...' : 'Save List'}
                        </Button>
                      </DialogActions>
                    </Dialog>

                    {/* WhatsApp Cloud Master Pairing Dialog (Unified 24/7 Engine on Railway) */}
                    <Dialog disableEnforceFocus disableRestoreFocus
                      open={openCloudQrDialog}
                      onClose={() => setOpenCloudQrDialog(false)}
                      maxWidth="xs"
                      fullWidth
                      PaperProps={{ sx: { borderRadius: 2, p: 2, textAlign: 'center' } }}
                    >
                      <DialogTitle sx={{ fontWeight: 800, pb: 1, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <WhatsAppIcon sx={{ color: '#25d366', fontSize: 26 }} />
                          <Typography variant="h6" sx={{ fontWeight: 800 }}>WhatsApp Cloud Master Pairing</Typography>
                        </Box>
                        <IconButton size="small" onClick={() => setOpenCloudQrDialog(false)}>
                          <CloseIcon fontSize="small" />
                        </IconButton>
                      </DialogTitle>
                      <DialogContent sx={{ pt: 1 }}>
                        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                          Official Company WhatsApp Line: <strong>{cloudWaStatus.phone || selfWhatsappNumber || 'Not Connected'}</strong>
                        </Typography>
                        {cloudWaStatus.isReady ? (
                          <Box sx={{ p: 2, bgcolor: '#f0fdf4', borderRadius: 2, border: '1px solid #86efac', mb: 2 }}>
                            <Typography variant="subtitle1" sx={{ color: '#16a34a', fontWeight: 800 }}>
                              ✅ Cloud Master is Online & Connected!
                            </Typography>
                            <Typography variant="caption" sx={{ color: '#15803d' }}>
                              Linked Device: {cloudWaStatus.name || 'Company WhatsApp'} ({cloudWaStatus.phone || selfWhatsappNumber})
                            </Typography>
                          </Box>
                        ) : cloudWaStatus.qrCode ? (
                          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', mb: 2 }}>
                            <img
                              src={cloudWaStatus.qrCode}
                              alt="WhatsApp QR Code"
                              style={{ width: 240, height: 240, borderRadius: 8, border: '1px solid #cbd5e1' }}
                            />
                            <Typography variant="caption" sx={{ mt: 1.5, color: '#475569', fontWeight: 600 }}>
                              1. Open WhatsApp on {cloudWaStatus.phone || selfWhatsappNumber || 'your company phone'}<br />
                              2. Tap Menu / Settings &gt; Linked Devices<br />
                              3. Scan this QR Code to pair Cloud WhatsApp
                            </Typography>
                          </Box>
                        ) : (
                          <Box sx={{ p: 3, bgcolor: '#f8fafc', borderRadius: 2, mb: 2 }}>
                            <Typography variant="body2" color="text.secondary">
                              {cloudWaStatus.status === 'CONNECTING' ? 'Connecting to WhatsApp Cloud Master...' : 'Ready to link device.'}
                            </Typography>
                          </Box>
                        )}
                      </DialogContent>
                      <DialogActions sx={{ justifyContent: 'space-between', px: 2 }}>
                        <Button
                          size="small"
                          color="warning"
                          onClick={handleCloudWaReconnect}
                          disabled={reconnectingCloudWa}
                          startIcon={reconnectingCloudWa ? <CircularProgress size={14} /> : <RefreshIcon />}
                        >
                          {reconnectingCloudWa ? 'Reconnecting...' : 'Force Reconnect'}
                        </Button>
                        <Button
                          variant="contained"
                          size="small"
                          onClick={() => setOpenCloudQrDialog(false)}
                          sx={{ backgroundColor: '#25d366', '&:hover': { backgroundColor: '#1ebe5d' } }}
                        >
                          {cloudWaStatus.isReady ? 'Done' : 'Close'}
                        </Button>
                      </DialogActions>
                    </Dialog>

                    {/* Connect Accounts Settings Modal (Option A: Meta OAuth | Option B: Manual Entry + SMTP) */}
                    <Dialog
                      disableEnforceFocus
                      disableRestoreFocus
                      open={connectModalOpen}
                      onClose={() => setConnectModalOpen(false)}
                      maxWidth="sm"
                      fullWidth
                      PaperProps={{ sx: { borderRadius: 2 } }}
                    >
                      <DialogTitle sx={{ fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'space-between', pb: 1 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <SettingsIcon sx={{ color: '#30368a' }} />
                          <Typography variant="h6" sx={{ fontWeight: 800 }}>Connect Marketing, WhatsApp & Email Accounts</Typography>
                        </Box>
                        <IconButton size="small" onClick={() => setConnectModalOpen(false)}>
                          <CloseIcon fontSize="small" />
                        </IconButton>
                      </DialogTitle>
                      <Tabs
                        value={connectTab}
                        onChange={(_, val) => setConnectTab(val)}
                        variant="fullWidth"
                        sx={{ borderBottom: '1px solid #e2e8f0', px: 2 }}
                      >
                        <Tab value="oauth" label="Option A: Meta OAuth" />
                        <Tab value="manual" label="Option B: Manual Entry & SMTP" />
                      </Tabs>
                      <DialogContent sx={{ pt: 2.5 }}>
                        {connectTab === 'oauth' ? (
                          <Box sx={{ textAlign: 'center', py: 2 }}>
                            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                              Connect your company&apos;s Facebook Page and linked Instagram Business account in one click via Meta OAuth. Access tokens are encrypted with AES-256-GCM at rest.
                            </Typography>
                            {!integrations.oauthConfigured && (
                              <Alert severity="info" sx={{ mb: 2, textAlign: 'left' }}>
                                Meta OAuth App credentials are not configured on this server yet. Switch to <strong>Option B: Manual Entry &amp; SMTP</strong> to paste your Facebook Page ID, Instagram Business ID, and Long-Lived Page Access Token directly.
                              </Alert>
                            )}
                            <Button
                              variant="contained"
                              startIcon={startingOAuth ? <CircularProgress size={16} color="inherit" /> : <FacebookIcon />}
                              onClick={handleStartMetaOAuth}
                              disabled={startingOAuth}
                              sx={{ backgroundColor: '#1877f2', textTransform: 'none', fontWeight: 700, px: 3, py: 1.2, '&:hover': { backgroundColor: '#155ec2' } }}
                            >
                              {startingOAuth ? 'Launching Meta OAuth...' : 'Connect Facebook Page & Instagram via Meta'}
                            </Button>
                          </Box>
                        ) : (
                          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                            <Alert severity="info" sx={{ py: 0.5 }}>
                              All access tokens and SMTP passwords are encrypted at rest (AES-256-GCM) and never returned to the browser. Leave token/password blank to keep existing saved secrets.
                            </Alert>

                            <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#1877f2', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                              <span>Facebook Page & Instagram Business</span>
                              <Box sx={{ display: 'flex', gap: 1 }}>
                                {integrations.facebook?.connected && !integrations.isDefaultTenant && (
                                  <Button size="small" color="error" onClick={() => handleDisconnectChannel('facebook')} disabled={savingIntegration}>Disconnect FB</Button>
                                )}
                                {integrations.instagram?.connected && !integrations.isDefaultTenant && (
                                  <Button size="small" color="error" onClick={() => handleDisconnectChannel('instagram')} disabled={savingIntegration}>Disconnect IG</Button>
                                )}
                              </Box>
                            </Typography>
                            <Grid container spacing={1.5}>
                              <Grid item xs={12} sm={6}>
                                <TextField
                                  fullWidth
                                  size="small"
                                  label="Facebook Page ID"
                                  value={manualForm.facebookPageId}
                                  onChange={(e) => setManualForm({ ...manualForm, facebookPageId: e.target.value })}
                                />
                              </Grid>
                              <Grid item xs={12} sm={6}>
                                <TextField
                                  fullWidth
                                  size="small"
                                  label="Facebook Page Name"
                                  placeholder="e.g. Acme Solar SARL"
                                  value={manualForm.facebookPageName}
                                  onChange={(e) => setManualForm({ ...manualForm, facebookPageName: e.target.value })}
                                />
                              </Grid>
                              <Grid item xs={12} sm={6}>
                                <TextField
                                  fullWidth
                                  size="small"
                                  name="igBusinessId"
                                  autoComplete="off"
                                  inputProps={{ autoComplete: 'off', style: { textTransform: 'none' } }}
                                  label="Instagram Business ID"
                                  value={manualForm.instagramUserId}
                                  onChange={(e) => setManualForm({ ...manualForm, instagramUserId: e.target.value })}
                                />
                              </Grid>
                              <Grid item xs={12} sm={6}>
                                <TextField
                                  fullWidth
                                  size="small"
                                  name="igHandle"
                                  autoComplete="off"
                                  inputProps={{ autoComplete: 'off', style: { textTransform: 'none' } }}
                                  label="Instagram @username"
                                  placeholder="e.g. acme.solar"
                                  value={manualForm.instagramUsername}
                                  onChange={(e) => setManualForm({ ...manualForm, instagramUsername: e.target.value })}
                                />
                              </Grid>
                              <Grid item xs={12}>
                                <TextField
                                  fullWidth
                                  size="small"
                                  name="metaPageAccessToken"
                                  type="password"
                                  autoComplete="new-password"
                                  inputProps={{ 'data-password-field': 'true', autoComplete: 'new-password', style: { textTransform: 'none' } }}
                                  label="Long-Lived Page Access Token"
                                  placeholder={integrations.facebook?.connected ? '•••••••• (saved securely — enter new token to replace)' : 'Paste Meta Long-Lived Page Access Token'}
                                  value={manualForm.pageAccessToken}
                                  onChange={(e) => setManualForm({ ...manualForm, pageAccessToken: e.target.value })}
                                />
                              </Grid>
                            </Grid>

                            <Divider />
                            <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#128c7e' }}>
                              WhatsApp Sender Line
                            </Typography>
                            <TextField
                              fullWidth
                              size="small"
                              name="waSenderPhone"
                              autoComplete="off"
                              label="Company WhatsApp Sender Phone"
                              placeholder="e.g. +243 999 000 111"
                              value={manualForm.whatsappSenderPhone}
                              onChange={(e) => setManualForm({ ...manualForm, whatsappSenderPhone: e.target.value })}
                            />

                            <Divider />
                            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                              <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#334155' }}>
                                Custom Domain Email (SMTP) for Invoices & Quotations
                              </Typography>
                              <FormControlLabel
                                control={
                                  <Switch
                                    size="small"
                                    checked={manualForm.smtpEnabled}
                                    onChange={(e) => setManualForm({ ...manualForm, smtpEnabled: e.target.checked })}
                                  />
                                }
                                label="Enable"
                              />
                            </Box>
                            {manualForm.smtpEnabled && (
                              <Grid container spacing={1.5}>
                                <Grid item xs={12} sm={8}>
                                  <TextField fullWidth size="small" name="customSmtpHost" autoComplete="off" inputProps={{ autoComplete: 'off', style: { textTransform: 'none' } }} label="SMTP Host" placeholder="smtp.yourdomain.com" value={manualForm.smtpHost} onChange={(e) => setManualForm({ ...manualForm, smtpHost: e.target.value })} />
                                </Grid>
                                <Grid item xs={12} sm={4}>
                                  <TextField fullWidth size="small" name="customSmtpPort" autoComplete="off" label="Port" value={manualForm.smtpPort} onChange={(e) => setManualForm({ ...manualForm, smtpPort: e.target.value })} />
                                </Grid>
                                <Grid item xs={12} sm={6}>
                                  <TextField fullWidth size="small" name="customSmtpUser" autoComplete="off" inputProps={{ autoComplete: 'off', style: { textTransform: 'none' } }} label="SMTP Username" value={manualForm.smtpUser} onChange={(e) => setManualForm({ ...manualForm, smtpUser: e.target.value })} />
                                </Grid>
                                <Grid item xs={12} sm={6}>
                                  <TextField fullWidth size="small" name="customSmtpPass" type="password" autoComplete="new-password" inputProps={{ 'data-password-field': 'true', autoComplete: 'new-password', style: { textTransform: 'none' } }} label="SMTP Password" placeholder={integrations.smtp?.hasPassword ? '•••••••• (saved)' : 'App password'} value={manualForm.smtpPass} onChange={(e) => setManualForm({ ...manualForm, smtpPass: e.target.value })} />
                                </Grid>
                                <Grid item xs={12} sm={6}>
                                  <TextField fullWidth size="small" name="customSmtpFromName" autoComplete="off" inputProps={{ autoComplete: 'off', style: { textTransform: 'none' } }} label="From Name" value={manualForm.smtpFromName} onChange={(e) => setManualForm({ ...manualForm, smtpFromName: e.target.value })} />
                                </Grid>
                                <Grid item xs={12} sm={6}>
                                  <TextField fullWidth size="small" name="customSmtpFromEmail" autoComplete="off" inputProps={{ autoComplete: 'off', style: { textTransform: 'none' } }} label="From Email" value={manualForm.smtpFromEmail} onChange={(e) => setManualForm({ ...manualForm, smtpFromEmail: e.target.value })} />
                                </Grid>
                              </Grid>
                            )}
                          </Box>
                        )}
                      </DialogContent>
                      <DialogActions sx={{ px: 3, pb: 2 }}>
                        <Button onClick={() => setConnectModalOpen(false)} disabled={savingIntegration}>Close</Button>
                        {connectTab === 'manual' && (
                          <Button
                            variant="contained"
                            onClick={handleSaveManualIntegrations}
                            disabled={savingIntegration}
                            sx={{ backgroundColor: '#30368a', '&:hover': { backgroundColor: '#202a5a' } }}
                          >
                            {savingIntegration ? 'Saving...' : 'Save Connected Accounts'}
                          </Button>
                        )}
                      </DialogActions>
                    </Dialog>

                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1, flexWrap: 'wrap', gap: 1 }}>
                      <Typography variant="subtitle2" sx={{ fontWeight: 600, color: '#475569' }}>
                        Target Dispatch Platforms:
                      </Typography>
                      <Button
                        size="small"
                        variant="outlined"
                        startIcon={<LinkIcon fontSize="small" />}
                        onClick={() => setConnectModalOpen(true)}
                        sx={{ textTransform: 'none', fontWeight: 700, borderColor: '#30368a', color: '#30368a' }}
                      >
                        Connect Accounts
                      </Button>
                    </Box>
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, mb: 3 }}>
                      <FormControlLabel
                        control={
                          <Checkbox
                            checked={targetPlatforms.facebook}
                            onChange={(e) => setTargetPlatforms({ ...targetPlatforms, facebook: e.target.checked })}
                            disabled={loadingPreview || loadingPublish || !integrations.facebook?.connected}
                            sx={{ color: '#1877f2', '&.Mui-checked': { color: '#1877f2' } }}
                          />
                        }
                        label={
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.8 }}>
                            <FacebookIcon sx={{ color: '#1877f2' }} />
                            <Typography sx={{ fontWeight: 500 }}>
                              {integrations.facebook?.connected
                                ? `Facebook Page (${integrations.facebook.pageName || integrations.facebook.pageId})`
                                : 'Facebook Page'}
                            </Typography>
                            {integrations.facebook?.connected ? (
                              <Chip label="Connected" size="small" sx={{ height: 18, fontSize: '0.65rem', backgroundColor: '#ecfdf5', color: '#047857', fontWeight: 600 }} />
                            ) : (
                              <Chip
                                clickable
                                onClick={(e) => { e.preventDefault(); setConnectModalOpen(true); }}
                                label="Connect Account"
                                size="small"
                                sx={{ height: 20, fontSize: '0.68rem', backgroundColor: '#eff6ff', color: '#1d4ed8', fontWeight: 700, border: '1px solid #bfdbfe' }}
                              />
                            )}
                          </Box>
                        }
                      />
                      <FormControlLabel
                        control={
                          <Checkbox
                            checked={targetPlatforms.whatsapp}
                            onChange={(e) => setTargetPlatforms({ ...targetPlatforms, whatsapp: e.target.checked })}
                            disabled={loadingPreview || loadingPublish}
                            sx={{ color: '#25d366', '&.Mui-checked': { color: '#25d366' } }}
                          />
                        }
                        label={
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.8, flexWrap: 'wrap' }}>
                            <WhatsAppIcon sx={{ color: '#25d366' }} />
                            <Typography sx={{ fontWeight: 500 }}>
                              {selfWhatsappNumber ? `WhatsApp (${selfWhatsappNumber})` : 'WhatsApp Direct Message'}
                            </Typography>
                            {integrations.isDefaultTenant ? (
                              <Chip
                                clickable
                                onClick={() => setOpenCloudQrDialog(true)}
                                label={
                                  cloudWaStatus.isReady
                                    ? `● Cloud Master: Connected`
                                    : cloudWaStatus.status === 'QR_READY'
                                    ? `● Cloud Master: Scan QR to Link`
                                    : cloudWaStatus.status === 'CONNECTING'
                                    ? `● Cloud Master: Connecting...`
                                    : `● Cloud Master: Offline (Click to Link)`
                                }
                                sx={{
                                  fontWeight: 700,
                                  fontSize: '0.68rem',
                                  cursor: 'pointer',
                                  bgcolor: cloudWaStatus.isReady ? '#dcfce7' : (cloudWaStatus.status === 'QR_READY' ? '#fef3c7' : '#fee2e2'),
                                  color: cloudWaStatus.isReady ? '#15803d' : (cloudWaStatus.status === 'QR_READY' ? '#b45309' : '#b91c1c'),
                                  border: '1px solid',
                                  borderColor: cloudWaStatus.isReady ? '#86efac' : (cloudWaStatus.status === 'QR_READY' ? '#fcd34d' : '#fca5a5')
                                }}
                              />
                            ) : (
                              <Chip
                                clickable
                                onClick={(e) => { e.preventDefault(); setConnectModalOpen(true); }}
                                label={selfWhatsappNumber ? 'wa.me Ready' : 'Connect Account'}
                                size="small"
                                sx={{
                                  height: 20,
                                  fontSize: '0.68rem',
                                  fontWeight: 700,
                                  bgcolor: selfWhatsappNumber ? '#ecfdf5' : '#fef3c7',
                                  color: selfWhatsappNumber ? '#047857' : '#92400e',
                                  border: '1px solid',
                                  borderColor: selfWhatsappNumber ? '#a7f3d0' : '#fde68a'
                                }}
                              />
                            )}
                          </Box>
                        }
                      />
                      <FormControlLabel
                        control={
                          <Checkbox
                            checked={targetPlatforms.instagram}
                            onChange={(e) => setTargetPlatforms({ ...targetPlatforms, instagram: e.target.checked })}
                            disabled={loadingPreview || loadingPublish || !integrations.instagram?.connected}
                            sx={{ color: '#e1306c', '&.Mui-checked': { color: '#e1306c' } }}
                          />
                        }
                        label={
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.8 }}>
                            <InstagramIcon sx={{ color: '#e1306c' }} />
                            <Typography sx={{ fontWeight: 500 }}>
                              {integrations.instagram?.connected
                                ? `Instagram Feed (@${String(integrations.instagram.username || integrations.instagram.igUserId).replace(/^@/, '')})`
                                : 'Instagram Feed'}
                            </Typography>
                            {integrations.instagram?.connected ? (
                              <Chip label="Connected" size="small" sx={{ height: 18, fontSize: '0.65rem', backgroundColor: '#ecfdf5', color: '#047857', fontWeight: 600 }} />
                            ) : (
                              <Chip
                                clickable
                                onClick={(e) => { e.preventDefault(); setConnectModalOpen(true); }}
                                label="Connect Account"
                                size="small"
                                sx={{ height: 20, fontSize: '0.68rem', backgroundColor: '#fdf2f8', color: '#be185d', fontWeight: 700, border: '1px solid #fbcfe8' }}
                              />
                            )}
                          </Box>
                        }
                      />
                    </Box>

                    {/* Stage 1 vs Stage 2 Action Buttons */}
                    {!previewGenerated ? (
                      <Button
                        type="submit"
                        variant="contained"
                        size="large"
                        disabled={loadingPreview || !brief.trim()}
                        startIcon={loadingPreview ? <CircularProgress size={20} color="inherit" /> : <AutoAwesomeIcon />}
                        sx={{
                          backgroundColor: '#30368a',
                          py: 1.5,
                          px: 4,
                          fontSize: '1rem',
                          fontWeight: 600,
                          textTransform: 'none',
                          borderRadius: 1.5,
                          '&:hover': { backgroundColor: '#202a5a' }
                        }}
                      >
                        {loadingPreview ? 'Generating Flyer Preview...' : '🎨 Generate Flyer Preview'}
                      </Button>
                    ) : (
                      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, alignItems: 'center' }}>
                        <Button
                          type="button"
                          variant="contained"
                          size="large"
                          disabled={loadingPublish}
                          onClick={handleApproveAndPublish}
                          startIcon={loadingPublish ? <CircularProgress size={20} color="inherit" /> : <RocketLaunchIcon />}
                          sx={{
                            backgroundColor: '#10b981',
                            py: 1.5,
                            px: 3.5,
                            fontSize: '1rem',
                            fontWeight: 600,
                            textTransform: 'none',
                            borderRadius: 1.5,
                            '&:hover': { backgroundColor: '#059669' }
                          }}
                        >
                          {loadingPublish ? 'Publishing to Selected Platforms...' : '🚀 Approve & Publish'}
                        </Button>

                        <Button
                          type="button"
                          variant="outlined"
                          size="large"
                          disabled={loadingPreview || loadingPublish}
                          onClick={handleGeneratePreview}
                          startIcon={loadingPreview ? <CircularProgress size={18} color="inherit" /> : <RefreshIcon />}
                          sx={{
                            py: 1.5,
                            px: 2.5,
                            fontSize: '0.95rem',
                            fontWeight: 600,
                            textTransform: 'none',
                            borderRadius: 1.5,
                            borderColor: '#64748b',
                            color: '#334155',
                            '&:hover': { borderColor: '#1e293b', backgroundColor: '#f1f5f9' }
                          }}
                        >
                          🔄 Regenerate
                        </Button>
                      </Box>
                    )}
                  </Box>
                </CardContent>
              </Card>
            </Grid>

            {/* Results Preview Column */}
            <Grid item xs={12} md={5}>
              <Card sx={{ borderRadius: 2, boxShadow: '0 4px 12px rgba(0,0,0,0.06)', minHeight: 460 }}>
                <CardContent sx={{ p: 3 }}>
                  <Typography variant="h6" sx={{ fontWeight: 600, color: '#202a5a', mb: 2 }}>
                    📊 Publication Results & Flyer Preview
                  </Typography>

                  {loadingPreview ? (
                    <Box sx={{ textAlign: 'center', py: 10 }}>
                      <CircularProgress size={52} sx={{ color: '#2563eb', mb: 2 }} />
                      <Typography variant="body1" sx={{ fontWeight: 600, color: '#1e293b' }}>
                        🎨 Generating High-Resolution Flyer...
                      </Typography>
                      <Typography variant="caption" sx={{ color: '#64748b', display: 'block', mt: 0.5 }}>
                        Composing graphics & formatting copy on 1080x1080 canvas...
                      </Typography>
                    </Box>
                  ) : result ? (
                    <Box>
                      {/* Preview Mode Alert Banner */}
                      {result.previewOnly && (
                        <Alert severity="info" sx={{ mb: 2.5, borderRadius: 1.5, backgroundColor: '#eff6ff', borderColor: '#bfdbfe', color: '#1e3a8a' }}>
                          <Typography variant="body2" sx={{ fontWeight: 600 }}>
                            🎨 Flyer Preview Generated
                          </Typography>
                          <Typography variant="caption" sx={{ display: 'block', mt: 0.5, color: '#2563eb' }}>
                            Review the generated layout below. When satisfied, click <strong>"🚀 Approve & Publish"</strong> on the left to broadcast to selected social channels.
                          </Typography>
                        </Alert>
                      )}

                      {/* Platform status chips (when published) */}
                      {!result.previewOnly && (
                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5, mb: 2.5 }}>
                          {result.facebook && (
                            <Box sx={{ p: 1.5, backgroundColor: result.facebook.success ? '#f0fdf4' : '#fef2f2', borderRadius: 1.5, border: '1px solid', borderColor: result.facebook.success ? '#bbf7d0' : '#fecaca' }}>
                              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                  <FacebookIcon sx={{ color: '#1877f2' }} />
                                  <Typography variant="body2" sx={{ fontWeight: 600 }}>
                                    {result.facebook.success ? 'Published to Facebook Page' : 'Facebook Dispatch Failed'}
                                  </Typography>
                                </Box>
                                {result.facebook.postId && (
                                  <Chip
                                    label={`Post: ${result.facebook.postId}`}
                                    size="small"
                                    component="a"
                                    href={result.facebook.postUrl || `https://www.facebook.com/${result.facebook.postId}`}
                                    target="_blank"
                                    clickable
                                    color="primary"
                                    icon={<LaunchIcon fontSize="small" />}
                                  />
                                )}
                              </Box>
                              {result.facebook.error && !result.facebook.success && (
                                <Typography variant="caption" sx={{ color: '#dc2626', display: 'block', mt: 0.75, pl: 4 }}>
                                  {result.facebook.error}
                                </Typography>
                              )}
                            </Box>
                          )}

                          {result.whatsapp && (
                            <Box sx={{ p: 1.5, backgroundColor: result.whatsapp.success ? '#f0fdf4' : '#fef2f2', borderRadius: 1.5, border: '1px solid', borderColor: result.whatsapp.success ? '#bbf7d0' : '#fecaca' }}>
                              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                  <WhatsAppIcon sx={{ color: '#25d366' }} />
                                  <Typography variant="body2" sx={{ fontWeight: 600 }}>
                                    {result.whatsapp.success ? (result.whatsapp.message || 'WhatsApp Delivered Successfully') : 'WhatsApp Delivery Failed'}
                                  </Typography>
                                </Box>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.8 }}>
                                  {result.whatsapp.target && !result.whatsapp.report && (
                                    <>
                                      <Chip label={result.whatsapp.target} size="small" color={result.whatsapp.success ? "success" : "default"} />
                                      <Chip
                                        label="Open Chat"
                                        size="small"
                                        component="a"
                                        href={`https://wa.me/${String(result.whatsapp.target || '').replace(/[^0-9]/g, '')}?text=${encodeURIComponent(result.copy?.caption || result.brief || '')}`}
                                        target="_blank"
                                        clickable
                                        color="success"
                                        variant="outlined"
                                        icon={<LaunchIcon fontSize="small" />}
                                      />
                                    </>
                                  )}
                                </Box>
                              </Box>
                              {result.whatsapp.report && Array.isArray(result.whatsapp.report.details) && (
                                <Box sx={{ mt: 1, pl: 0.5 }}>
                                  <Typography variant="caption" sx={{ display: 'block', fontWeight: 700, color: '#334155', mb: 0.5 }}>
                                    Report: {result.whatsapp.report.sent} sent · {result.whatsapp.report.failed} failed
                                    {result.whatsapp.report.skipped ? ` · ${result.whatsapp.report.skipped} skipped` : ''}
                                  </Typography>
                                  <Box sx={{ maxHeight: 180, overflowY: 'auto' }}>
                                    {result.whatsapp.report.details.map((d, idx) => {
                                      const cust = customers.find((c) => String(getCustomerPhone(c)).replace(/[^0-9]/g, '').slice(-9) === String(d.number).slice(-9));
                                      const label = d.self ? 'Global Gate (Message yourself)' : (cust?.Customer || cust?.customerFullName || '');
                                      return (
                                        <Typography
                                          key={`${d.number}-${idx}`}
                                          variant="caption"
                                          sx={{ display: 'block', color: d.status === 'sent' ? '#15803d' : (d.status === 'failed' ? '#dc2626' : '#b45309') }}
                                        >
                                          {d.status === 'sent' ? '✅' : (d.status === 'failed' ? '❌' : '⏭️')} {label ? `${label} - ` : ''}+{d.number}
                                          {d.error ? ` (${d.error})` : ''}
                                        </Typography>
                                      );
                                    })}
                                  </Box>
                                </Box>
                              )}
                              {result.whatsapp.error && !result.whatsapp.success && (
                                <Box sx={{ mt: 0.75, pl: 4 }}>
                                  <Typography variant="caption" sx={{ color: '#dc2626', display: 'block' }}>
                                    {result.whatsapp.error} — You can also click "Open Chat" above to dispatch directly via WhatsApp.
                                  </Typography>
                                  {(result.whatsapp.error.includes('QR') || result.whatsapp.error.includes('linked') || result.whatsapp.error.includes('timed out') || !cloudWaStatus.isReady) && (
                                    <Button
                                      size="small"
                                      variant="outlined"
                                      color="warning"
                                      onClick={() => setOpenCloudQrDialog(true)}
                                      startIcon={<QrCode2Icon />}
                                      sx={{ mt: 0.75, fontSize: '0.75rem', textTransform: 'none', fontWeight: 600 }}
                                    >
                                      Check Cloud WhatsApp Master
                                    </Button>
                                  )}
                                </Box>
                              )}
                            </Box>
                          )}

                          {result.instagram && (
                            <Box sx={{ p: 1.5, backgroundColor: result.instagram.success ? '#fdf2f8' : '#fffbeb', borderRadius: 1.5, border: '1px solid', borderColor: result.instagram.success ? '#fbcfe8' : '#fef3c7' }}>
                              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                  <InstagramIcon sx={{ color: '#e1306c' }} />
                                  <Typography variant="body2" sx={{ fontWeight: 600, color: result.instagram.success ? '#1e293b' : '#92400e' }}>
                                    {result.instagram.success ? 'Published to Instagram Feed' : 'Instagram Status / Notice'}
                                  </Typography>
                                </Box>
                                {result.instagram.postId ? (
                                  <Chip
                                    label={`Post: ${result.instagram.postId}`}
                                    size="small"
                                    component="a"
                                    href={result.instagram.postUrl || `https://www.instagram.com/p/${result.instagram.postId}`}
                                    target="_blank"
                                    clickable
                                    sx={{ backgroundColor: '#e1306c', color: '#fff' }}
                                    icon={<LaunchIcon fontSize="small" sx={{ color: '#fff !important' }} />}
                                  />
                                ) : (
                                  <Chip label="Notice" size="small" sx={{ height: 20, fontSize: '0.7rem', backgroundColor: '#fef3c7', color: '#b45309', fontWeight: 600 }} />
                                )}
                              </Box>
                              {result.instagram.error && !result.instagram.success && (
                                <Typography variant="caption" sx={{ color: '#b45309', display: 'block', mt: 0.75, pl: 3.5, lineHeight: 1.4 }}>
                                  {result.instagram.error}
                                </Typography>
                              )}
                            </Box>
                          )}
                        </Box>
                      )}

                      {/* Generated Flyer Image / Remotion Studio Preview */}
                      {(result.flyerBase64 || result.copy || (isFullFlyer && productImage)) ? (
                        <Box sx={{ textAlign: 'center', mt: 1.5 }}>
                          {!isFullFlyer && result.copy ? (
                            <Box>
                              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 1, mb: 1.5 }}>
                                <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#1e293b' }}>
                                  {result.designMode === 'nairobi_ai'
                                    ? `✨ Nairobi Studio AI Design (${flyerAspect === 'reel' ? '1080×1920 Reel' : '1080×1080 Flyer'})`
                                    : `🎬 Remotion Studio Preview (${flyerAspect === 'reel' ? '1080×1920 Reel' : '1080×1080 Flyer'})`}
                                </Typography>
                                <Box sx={{ display: 'flex', gap: 0.75 }}>
                                  <Chip
                                    label="1080×1080 Post"
                                    size="small"
                                    clickable
                                    color={flyerAspect === 'square' ? 'primary' : 'default'}
                                    onClick={() => setFlyerAspect('square')}
                                  />
                                  <Chip
                                    label="1080×1920 Reel"
                                    size="small"
                                    clickable
                                    color={flyerAspect === 'reel' ? 'primary' : 'default'}
                                    onClick={() => setFlyerAspect('reel')}
                                  />
                                </Box>
                              </Box>

                              <Box
                                sx={{
                                  width: '100%',
                                  maxWidth: flyerAspect === 'reel' ? 280 : 400,
                                  mx: 'auto',
                                  borderRadius: 2,
                                  overflow: 'hidden',
                                  boxShadow: '0 10px 28px rgba(15, 23, 42, 0.25)',
                                  border: '1px solid #cbd5e1',
                                }}
                              >
                                <Player
                                  component={MarketingFlyerComposition}
                                  inputProps={{
                                    badge: result.copy?.badge || 'SPECIAL OFFER',
                                    headline: result.copy?.headline || result.headline || 'GLOBAL GATE OFFER',
                                    subtitle: result.copy?.details || '',
                                    slogan: result.copy?.slogan || customSlogan || '',
                                    badges: result.copy?.badges || [],
                                    productImage: productImage || uploadedImages[0]?.dataUrl || null,
                                    aiFlyerImage: result.designMode === 'nairobi_ai' ? (result.flyerBase64 || null) : null,
                                    videoClips: uploadedVideos,
                                    showcaseMedia,
                                    reelStyle,
                                    beatDropOffsetSec: Number(beatDropOffsetSec) || 4.0,
                                    audioSrc: customAudio?.dataUrl || null,
                                    designMode: result.designMode || 'studio',
                                    theme,
                                    aspect: (reelStyle === 'beat_drop' || uploadedVideos.length > 0) ? 'reel' : flyerAspect,
                                  }}
                                  durationInFrames={
                                    reelStyle === 'beat_drop' && showcaseMedia.length > 0
                                      ? computeBeatDropTimeline({ mediaItems: showcaseMedia, beatDropOffsetSec: Number(beatDropOffsetSec) || 4.0, fps: 30 }).totalDurationInFrames
                                      : (uploadedVideos.length > 0 ? Math.min(450, uploadedVideos.length * 90 + 60) : 150)
                                  }
                                  compositionWidth={1080}
                                  compositionHeight={(flyerAspect === 'reel' || reelStyle === 'beat_drop' || uploadedVideos.length > 0) ? 1920 : 1080}
                                  fps={30}
                                  controls
                                  loop
                                  autoPlay
                                  style={{ width: '100%' }}
                                />
                              </Box>

                              {/* Export Action Buttons (Studio PNG & MP4 Video/Reels) */}
                              <Box sx={{ display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: 1.25, mt: 2 }}>
                                <Button
                                  size="small"
                                  variant="outlined"
                                  onClick={async () => {
                                    if (!stillContainerRef.current) return;
                                    try {
                                      const dataUrl = await toPng(stillContainerRef.current, {
                                        width: 1080,
                                        height: flyerAspect === 'reel' ? 1920 : 1080,
                                        pixelRatio: 1,
                                        cacheBust: true,
                                        skipFonts: true,
                                      });
                                      const a = document.createElement('a');
                                      a.href = dataUrl;
                                      a.download = `GlobalGate-Flyer-${flyerAspect}.png`;
                                      document.body.appendChild(a);
                                      a.click();
                                      document.body.removeChild(a);
                                    } catch (e) {
                                      toast.error('Failed to export Studio PNG');
                                    }
                                  }}
                                  sx={{ textTransform: 'none', fontWeight: 600 }}
                                >
                                  📥 Download Studio PNG
                                </Button>

                                <Button
                                  size="small"
                                  variant="contained"
                                  disabled={exportingMp4}
                                  onClick={async () => {
                                    if (!window.electron || typeof window.electron.exportMarketingMp4 !== 'function') {
                                      toast.info('MP4 Video / Reels rendering is available in the Global Gate Desktop app.');
                                      return;
                                    }
                                    setExportingMp4(true);
                                    try {
                                      const res = await window.electron.exportMarketingMp4({
                                        badge: result.copy?.badge || 'SPECIAL OFFER',
                                        headline: result.copy?.headline || result.headline || 'GLOBAL GATE OFFER',
                                        subtitle: result.copy?.details || '',
                                        slogan: result.copy?.slogan || customSlogan || '',
                                        badges: result.copy?.badges || [],
                                        productImage: productImage || uploadedImages[0]?.dataUrl || null,
                                        aiFlyerImage: result.designMode === 'nairobi_ai' ? (result.flyerBase64 || null) : null,
                                        videoClips: uploadedVideos,
                                        showcaseMedia,
                                        reelStyle,
                                        beatDropOffsetSec: Number(beatDropOffsetSec) || 4.0,
                                        customAudioSrc: customAudio?.dataUrl || null,
                                        designMode: result.designMode || 'studio',
                                        theme,
                                        aspect: (reelStyle === 'beat_drop' || uploadedVideos.length > 0) ? 'reel' : flyerAspect,
                                      });
                                      if (res?.success) {
                                        toast.success(`🎬 MP4 saved to ${res.filePath}`);
                                      } else if (!res?.canceled) {
                                        toast.error(res?.error || 'MP4 export failed');
                                      }
                                    } catch (e) {
                                      toast.error(e.message || 'MP4 export failed');
                                    } finally {
                                      setExportingMp4(false);
                                    }
                                  }}
                                  sx={{ textTransform: 'none', fontWeight: 600, backgroundColor: '#7c3aed', '&:hover': { backgroundColor: '#6d28d9' } }}
                                >
                                  {exportingMp4 ? '⏳ Rendering MP4...' : '🎬 Export MP4 Video / Reel'}
                                </Button>
                              </Box>

                              {/* Hidden 1080x1080 / 1080x1920 offscreen node for crisp PNG capture */}
                              <div
                                style={{
                                  position: 'fixed',
                                  left: 0,
                                  top: 0,
                                  width: 1080,
                                  height: flyerAspect === 'reel' ? 1920 : 1080,
                                  opacity: 0.001,
                                  zIndex: -1,
                                  pointerEvents: 'none',
                                  overflow: 'hidden',
                                }}
                              >
                                <div
                                  ref={stillContainerRef}
                                  style={{
                                    position: 'relative',
                                    width: 1080,
                                    height: flyerAspect === 'reel' ? 1920 : 1080,
                                  }}
                                >
                                  <MarketingFlyerStill
                                    badge={result.copy?.badge || 'SPECIAL OFFER'}
                                    headline={result.copy?.headline || result.headline || 'GLOBAL GATE OFFER'}
                                    subtitle={result.copy?.details || ''}
                                    slogan={result.copy?.slogan || customSlogan || ''}
                                    badges={result.copy?.badges || []}
                                    productImage={productImage || null}
                                    aiFlyerImage={result.designMode === 'nairobi_ai' ? (result.flyerBase64 || null) : null}
                                    designMode={result.designMode || 'studio'}
                                    theme={theme}
                                    aspect={flyerAspect}
                                  />
                                </div>
                              </div>
                            </Box>
                          ) : (
                            <>
                              <Typography variant="subtitle2" sx={{ fontWeight: 600, color: '#475569', mb: 1, textAlign: 'left' }}>
                                {isFullFlyer ? 'Ready-Made Flyer Graphic (Direct Broadcast)' : 'Generated Studio Flyer (1080x1080)'}
                              </Typography>
                              <img
                                src={normalizeImageSrc(result.flyerBase64 || productImage)}
                                alt="Flyer Preview"
                                style={{
                                  width: '100%',
                                  maxHeight: 380,
                                  objectFit: 'contain',
                                  borderRadius: 8,
                                  boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                                  border: '1px solid #e2e8f0'
                                }}
                              />
                            </>
                          )}
                        </Box>
                      ) : (
                        <Alert severity="info" sx={{ mt: 2 }}>
                          Flyer image is stored on local workstation.
                        </Alert>
                      )}

                      {/* Headline & Caption Preview */}
                      {(result.headline || result.copy?.headline) && (
                        <Box sx={{ mt: 2 }}>
                          <Typography variant="subtitle2" sx={{ fontWeight: 600, color: '#475569', mb: 0.5 }}>
                            Flyer Headline:
                          </Typography>
                          <Paper sx={{ p: 1.2, backgroundColor: '#f1f5f9', fontWeight: 700, fontSize: '0.9rem', color: '#0f172a' }}>
                            {result.headline || result.copy?.headline}
                          </Paper>
                        </Box>
                      )}

                      {result.aiImageNote && (
                        <Alert severity={result.aiImageSource === 'tailored_vector_fallback' ? 'info' : 'success'} sx={{ mt: 1.5, py: 0.25, fontSize: '0.8rem' }}>
                          {result.aiImageNote}
                        </Alert>
                      )}

                      {result.copy?.captions ? (
                        <Box sx={{ mt: 2, display: 'flex', flexDirection: 'column', gap: 1.25 }}>
                          <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#1e293b' }}>
                            Tailored Platform Captions (Nairobi Studio):
                          </Typography>
                          <Paper sx={{ p: 1.25, backgroundColor: '#f8fafc', borderLeft: '3px solid #1877f2' }}>
                            <Typography variant="caption" sx={{ fontWeight: 800, color: '#1877f2', display: 'block', mb: 0.5 }}>
                              Facebook Page{integrations.facebook?.pageName ? ` (${integrations.facebook.pageName})` : ''}
                            </Typography>
                            <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap', fontSize: '0.82rem', color: '#334155', maxHeight: 110, overflowY: 'auto' }}>
                              {result.copy.captions.facebook}
                            </Typography>
                          </Paper>
                          <Paper sx={{ p: 1.25, backgroundColor: '#f8fafc', borderLeft: '3px solid #e1306c' }}>
                            <Typography variant="caption" sx={{ fontWeight: 800, color: '#e1306c', display: 'block', mb: 0.5 }}>
                              Instagram{integrations.instagram?.username ? ` (@${integrations.instagram.username})` : ''}
                            </Typography>
                            <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap', fontSize: '0.82rem', color: '#334155', maxHeight: 110, overflowY: 'auto' }}>
                              {result.copy.captions.instagram}
                            </Typography>
                          </Paper>
                          <Paper sx={{ p: 1.25, backgroundColor: '#f8fafc', borderLeft: '3px solid #16a34a' }}>
                            <Typography variant="caption" sx={{ fontWeight: 800, color: '#16a34a', display: 'block', mb: 0.5 }}>
                              WhatsApp Broadcast
                            </Typography>
                            <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap', fontSize: '0.82rem', color: '#334155', maxHeight: 110, overflowY: 'auto' }}>
                              {result.copy.captions.whatsapp}
                            </Typography>
                          </Paper>
                        </Box>
                      ) : result.copy?.caption && (
                        <Box sx={{ mt: 2 }}>
                          <Typography variant="subtitle2" sx={{ fontWeight: 600, color: '#475569', mb: 0.5 }}>
                            Promotional Caption:
                          </Typography>
                          <Paper sx={{ p: 1.5, backgroundColor: '#f8fafc', whiteSpace: 'pre-wrap', fontSize: '0.85rem', color: '#334155', maxHeight: 120, overflowY: 'auto' }}>
                            {result.copy.caption}
                          </Paper>
                        </Box>
                      )}
                    </Box>
                  ) : (
                    <Box sx={{ textAlign: 'center', py: 8, color: '#94a3b8' }}>
                      <CampaignIcon sx={{ fontSize: 64, mb: 1.5, opacity: 0.4 }} />
                      <Typography variant="body1" sx={{ fontWeight: 500 }}>
                        No flyer preview generated yet.
                      </Typography>
                      <Typography variant="body2" sx={{ color: '#94a3b8', mt: 0.5 }}>
                        Enter your promotional brief on the left and click "Generate Flyer Preview" to review the card and copy before publishing.
                      </Typography>
                    </Box>
                  )}
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </Container>
      </Box>
    </Box>
  );
}

export default MarketingViewAdmin;
