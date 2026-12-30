import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import {
  Box,
  Container,
  Paper,
  Typography,
  Button,
  Grid,
  TextField,
  Chip,
  Stepper,
  Step,
  StepLabel,
  Slider,
  ToggleButton,
  ToggleButtonGroup,
  Alert,
  CircularProgress,
  Divider,
  IconButton,
  InputAdornment,
  Autocomplete,
  MenuItem,
} from '@mui/material';
import LoginIcon from '@mui/icons-material/Login';
import RocketLaunchIcon from '@mui/icons-material/RocketLaunch';
import AutoFixHighIcon from '@mui/icons-material/AutoFixHigh';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import VerifiedUserIcon from '@mui/icons-material/VerifiedUser';
import VisibilityIcon from '@mui/icons-material/Visibility';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';
import { API_BASE_URL } from '../apiConfig';
import LogoImg from '../img/Images4.png';
import { COUNTRY_DIAL_CODES, validatePhoneDigits } from '../utils/countryDialCodes';

const PENDING_VERIFICATION_STORAGE_KEY = 'gg_pending_erp_verification';

const DEFAULT_BUNDLES = [
  {
    id: 'sales_billing',
    name: 'Sales & Billing',
    tagline: 'CRM, Quotations, Invoices, Payments, POS & Delivery Notes',
    baseMonthlyPrice: 29,
    perUserMonthlyPrice: 8,
    modules: ['Dashboard', 'Customer', 'Estimate', 'Invoice', 'Payment', 'Delivery-Note', 'Point-Of-Sell', 'Marketing', 'Reports', 'Rate'],
  },
  {
    id: 'operations_field',
    name: 'Operations & Field',
    tagline: 'Projects, Maintenance, Inspection Reports, Daily Tech Reports & Fleet',
    baseMonthlyPrice: 39,
    perUserMonthlyPrice: 10,
    modules: ['Dashboard', 'Project', 'Purchase-Order', 'Purchase', 'Maintenance', 'Maintenance-Order', 'Inspection-Report', 'Technician-Daily-Report', 'Fleet Management', 'Employee'],
  },
  {
    id: 'inventory_production',
    name: 'Inventory & Production',
    tagline: 'Warehouse Items, Item Out/Return/Purchase, Suppliers & Factory Production',
    baseMonthlyPrice: 35,
    perUserMonthlyPrice: 9,
    modules: ['Dashboard', 'Item', 'Item-Out', 'Item-Return', 'Item-Purchase', 'Supplier', 'Block-Factory', 'Block-Mixer', 'Purchase-Order', 'Reports'],
  },
  {
    id: 'full_erp',
    name: 'Full ERP Suite',
    tagline: 'All 33 modules — Sales, Inventory, Field Ops, Finance, HR & Payroll',
    baseMonthlyPrice: 69,
    perUserMonthlyPrice: 12,
    modules: ['Sales & Clients', 'Inventory & Production', 'Operations & Field', 'Finance & Accounting', 'HR & Payroll', 'Admin & Settings'],
  },
];

const STEPS = ['Welcome', 'Registration', 'Choose Bundle', 'Pricing & Activate'];

export default function ErpLandingFlow() {
  const navigate = useNavigate();
  const [step, setStep] = useState(0); // 0=Welcome, 1=Registration, 2=Bundle, 3=Pricing & Activate, 4=OTP Verify, 5=Done
  const [bundles, setBundles] = useState(DEFAULT_BUNDLES);
  const [annualDiscountPercent, setAnnualDiscountPercent] = useState(15);

  // Step 2: Registration fields
  const [companyName, setCompanyName] = useState('');
  const [contactName, setContactName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [dialCode, setDialCode] = useState('+243');
  const [country, setCountry] = useState('');
  const [loginUsername, setLoginUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [usernameStatus, setUsernameStatus] = useState({ checking: false, available: null, message: '' });
  const [generatingUser, setGeneratingUser] = useState(false);

  // Step 3 & 4: Bundle & Pricing Calculator
  const [selectedBundleId, setSelectedBundleId] = useState('full_erp');
  const [plannedUsers, setPlannedUsers] = useState(5);
  const [billingCycle, setBillingCycle] = useState('monthly');

  // Submission & OTP verification state
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [signupResult, setSignupResult] = useState(null);
  const [otpIdentifier, setOtpIdentifier] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [otpNewPassword, setOtpNewPassword] = useState('');
  const [otpConfirmPassword, setOtpConfirmPassword] = useState('');
  const [showOtpPassword, setShowOtpPassword] = useState(false);
  const [verifyingOtp, setVerifyingOtp] = useState(false);
  const [otpError, setOtpError] = useState('');
  const [resendCooldown, setResendCooldown] = useState(0);
  const [resendingOtp, setResendingOtp] = useState(false);
  const [resendMessage, setResendMessage] = useState('');
  const [resendError, setResendError] = useState('');

  // Rule 241: Auto-restore pending OTP verification step across page reloads or Loginadmin redirect
  useEffect(() => {
    try {
      const raw = localStorage.getItem(PENDING_VERIFICATION_STORAGE_KEY);
      if (!raw) return;
      const saved = JSON.parse(raw);
      if (saved && saved.step === 'verify_otp') {
        setSignupResult({
          email: saved.email || '',
          loginUsername: saved.loginUsername || '',
          companyCode: saved.companyCode || '',
          hasPassword: Boolean(saved.hasPassword),
        });
        if (saved.email) setEmail(saved.email);
        if (saved.loginUsername) setLoginUsername(saved.loginUsername);
        setOtpIdentifier(saved.email || saved.loginUsername || '');
        setStep(4);
      }
    } catch (_) {}
  }, []);

  useEffect(() => {
    axios
      .get(`${API_BASE_URL}/api/saas/pricing-config`)
      .then((res) => {
        if (Array.isArray(res?.data?.bundles) && res.data.bundles.length > 0) {
          setBundles(res.data.bundles);
        }
        if (typeof res?.data?.annualDiscountPercent === 'number') {
          setAnnualDiscountPercent(res.data.annualDiscountPercent);
        }
      })
      .catch(() => {});
  }, []);

  // Live global loginUsername availability check
  useEffect(() => {
    const raw = String(loginUsername || '').trim();
    if (!raw) {
      setUsernameStatus({ checking: false, available: null, message: '' });
      return;
    }
    let cancelled = false;
    setUsernameStatus((p) => ({ ...p, checking: true }));
    const t = setTimeout(async () => {
      try {
        const res = await axios.get(`${API_BASE_URL}/api/saas/check-username`, { params: { username: raw } });
        if (!cancelled) {
          setUsernameStatus({
            checking: false,
            available: Boolean(res?.data?.available),
            message: res?.data?.message || (res?.data?.available ? 'Available' : 'Already taken — choose another'),
          });
        }
      } catch (_) {
        if (!cancelled) setUsernameStatus({ checking: false, available: null, message: '' });
      }
    }, 300);
    return () => {
      cancelled = true;
      clearTimeout(t);
    };
  }, [loginUsername]);

  const handleAutoGenerate = async () => {
    setGeneratingUser(true);
    try {
      const res = await axios.get(`${API_BASE_URL}/api/saas/suggest-username`, {
        params: { name: contactName || companyName || 'admin', company: companyName },
      });
      if (res?.data?.suggested) setLoginUsername(res.data.suggested);
    } catch (_) {
      const fallback = String(contactName || companyName || 'user')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '.')
        .replace(/^\.+|\.+$/g, '');
      setLoginUsername(fallback || 'admin.erp');
    } finally {
      setGeneratingUser(false);
    }
  };

  const selectedBundle = useMemo(
    () => bundles.find((b) => b.id === selectedBundleId) || bundles[0],
    [bundles, selectedBundleId]
  );

  const pricing = useMemo(() => {
    const base = Number(selectedBundle?.baseMonthlyPrice || 0);
    const perUser = Number(selectedBundle?.perUserMonthlyPrice || 0);
    const seats = Math.max(1, Number(plannedUsers) || 1);
    const monthlySubtotal = base + perUser * seats;
    const discountRate = billingCycle === 'annual' ? annualDiscountPercent / 100 : 0;
    const effectiveMonthly = Math.round(monthlySubtotal * (1 - discountRate) * 100) / 100;
    const annualTotal = Math.round(effectiveMonthly * 12 * 100) / 100;
    return { base, perUser, seats, monthlySubtotal, effectiveMonthly, annualTotal };
  }, [selectedBundle, plannedUsers, billingCycle, annualDiscountPercent]);

  const phoneValidation = useMemo(() => validatePhoneDigits(phone), [phone]);
  const passwordValid = password.length >= 8 && password === confirmPassword;
  const canProceedRegistration =
    companyName.trim().length >= 2 &&
    contactName.trim().length >= 2 &&
    email.trim().includes('@') &&
    loginUsername.trim().length >= 2 &&
    usernameStatus.available !== false &&
    phoneValidation.valid &&
    passwordValid;

  const handleActivateTrial = async () => {
    setSubmitting(true);
    setSubmitError('');
    try {
      const cleanedLocalPhone = String(phone || '').trim().replace(/^0+/, '');
      const fullPhone = cleanedLocalPhone ? `${dialCode} ${cleanedLocalPhone}` : '';
      const res = await axios.post(`${API_BASE_URL}/api/saas/trial-signup`, {
        companyName: companyName.trim(),
        contactName: contactName.trim(),
        email: email.trim().toLowerCase(),
        phone: fullPhone,
        country: country.trim(),
        loginUsername: loginUsername.trim().toLowerCase(),
        password,
        bundleId: selectedBundleId,
        plannedUsers,
      });
      const resultData = { ...(res?.data || {}), hasPassword: password.length >= 8 };
      setSignupResult(resultData);
      setOtpIdentifier(resultData.email || email.trim().toLowerCase() || resultData.loginUsername || loginUsername.trim().toLowerCase());
      try {
        localStorage.setItem(
          PENDING_VERIFICATION_STORAGE_KEY,
          JSON.stringify({
            step: 'verify_otp',
            email: resultData.email || email.trim().toLowerCase(),
            loginUsername: resultData.loginUsername || loginUsername.trim().toLowerCase(),
            companyCode: resultData.companyCode || '',
            hasPassword: password.length >= 8,
          })
        );
      } catch (_) {}
      setStep(4);
    } catch (err) {
      setSubmitError(err?.response?.data?.message || 'Unable to start trial right now. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  // Rule 239: 60-second countdown timer for Resend Verification Code on Step 4
  useEffect(() => {
    if (step === 4) {
      // Only start automatic 60s cooldown right after fresh signup (if resuming manually, let them click Resend right away)
      setResendCooldown(signupResult?.emailSent ? 60 : 0);
      setResendMessage('');
      setResendError('');
    }
  }, [step]);

  useEffect(() => {
    if (resendCooldown <= 0) return undefined;
    const timer = setInterval(() => {
      setResendCooldown((prev) => (prev > 1 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [resendCooldown]);

  const resolveVerificationIdentifiers = () => {
    const rawId = String(otpIdentifier || '').trim().toLowerCase();
    const isEmailInput = rawId.includes('@');
    return {
      companyCode: signupResult?.companyCode || undefined,
      email: signupResult?.email || (isEmailInput ? rawId : email.trim().toLowerCase()) || undefined,
      loginUsername: signupResult?.loginUsername || (!isEmailInput && rawId ? rawId : loginUsername.trim().toLowerCase()) || undefined,
    };
  };

  const handleResendOtp = async () => {
    if (resendCooldown > 0 || resendingOtp) return;
    const ids = resolveVerificationIdentifiers();
    if (!ids.email && !ids.loginUsername && !ids.companyCode) {
      setResendError('Please enter your registered Email or Login Username first.');
      return;
    }
    setResendingOtp(true);
    setResendMessage('');
    setResendError('');
    setOtpError('');
    try {
      const res = await axios.post(`${API_BASE_URL}/api/saas/resend-otp`, ids);
      const nextCooldown = Number(res?.data?.cooldownSeconds) || 60;
      setResendCooldown(nextCooldown);
      setResendMessage(res?.data?.message || `A new 6-digit code was sent to ${res?.data?.email || ids.email || ids.loginUsername}`);
    } catch (err) {
      const retrySec = Number(err?.response?.data?.retryAfterSeconds);
      if (err?.response?.status === 429 && Number.isFinite(retrySec) && retrySec > 0) {
        setResendCooldown(retrySec);
      }
      setResendError(err?.response?.data?.message || 'Unable to resend verification code right now.');
    } finally {
      setResendingOtp(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    if (!otpCode.trim()) return;
    const ids = resolveVerificationIdentifiers();
    if (!ids.email && !ids.loginUsername && !ids.companyCode) {
      setOtpError('Please enter your registered Email or Login Username.');
      return;
    }
    const needsPasswordOnVerify = !signupResult?.hasPassword;
    if (needsPasswordOnVerify || otpNewPassword.length > 0) {
      if (otpNewPassword.length < 8) {
        setOtpError('Please set a password of at least 8 characters.');
        return;
      }
      if (otpNewPassword !== otpConfirmPassword) {
        setOtpError('Passwords do not match.');
        return;
      }
    }
    setVerifyingOtp(true);
    setOtpError('');
    try {
      await axios.post(`${API_BASE_URL}/api/saas/verify-email-otp`, {
        ...ids,
        otp: otpCode.trim(),
        ...(otpNewPassword.length >= 8 ? { newPassword: otpNewPassword } : {}),
      });
      try {
        localStorage.removeItem(PENDING_VERIFICATION_STORAGE_KEY);
      } catch (_) {}
      setStep(5);
    } catch (err) {
      setOtpError(err?.response?.data?.message || 'Invalid or expired verification code.');
    } finally {
      setVerifyingOtp(false);
    }
  };

  const handleCancelPendingVerification = () => {
    try {
      localStorage.removeItem(PENDING_VERIFICATION_STORAGE_KEY);
    } catch (_) {}
    setSignupResult(null);
    setOtpCode('');
    setOtpNewPassword('');
    setOtpConfirmPassword('');
    setOtpError('');
    setResendMessage('');
    setResendError('');
    setStep(0);
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #0b1437 0%, #1e3a8a 55%, #0f172a 100%)',
        py: { xs: 3, md: 5 },
        px: 2,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
      }}
    >
      {/* Top Bar */}
      <Container maxWidth="lg" sx={{ mb: 3 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 1.5 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, cursor: 'pointer' }} onClick={() => setStep(0)}>
            <img src={LogoImg} alt="GG ERP" style={{ height: 42, width: 'auto', borderRadius: 8 }} />
            <Box>
              <Typography variant="h6" sx={{ color: '#fff', fontWeight: 900, letterSpacing: '0.5px', lineHeight: 1.1 }}>
                GG ERP
              </Typography>
              <Typography variant="caption" sx={{ color: '#93c5fd', fontWeight: 600 }}>
                CLOUD ERP &amp; FIELD OPERATIONS
              </Typography>
            </Box>
          </Box>
          <Button
            variant="outlined"
            startIcon={<LoginIcon />}
            onClick={() => navigate('/Loginadmin')}
            sx={{ color: '#fff', borderColor: 'rgba(255,255,255,0.45)', '&:hover': { borderColor: '#fff', bgcolor: 'rgba(255,255,255,0.08)' }, textTransform: 'none', fontWeight: 700 }}
          >
            Sign In
          </Button>
        </Box>
      </Container>

      <Container maxWidth="md">
        {step > 0 && step <= 3 && (
          <Paper elevation={0} sx={{ p: 2, mb: 2.5, borderRadius: 2.5, bgcolor: 'rgba(255,255,255,0.96)' }}>
            <Stepper activeStep={step} alternativeLabel>
              {STEPS.map((label) => (
                <Step key={label}>
                  <StepLabel>{label}</StepLabel>
                </Step>
              ))}
            </Stepper>
          </Paper>
        )}

        {/* PAGE 1 — GG ERP WELCOME */}
        {step === 0 && (
          <Paper elevation={6} sx={{ p: { xs: 3, md: 5 }, borderRadius: 3.5, textAlign: 'center', bgcolor: '#ffffff' }}>
            <Chip label="MULTI-COMPANY CLOUD ERP • WEB, DESKTOP & ANDROID" sx={{ mb: 2, bgcolor: '#eff6ff', color: '#1d4ed8', fontWeight: 800, fontSize: '0.72rem' }} />
            <Typography variant="h3" sx={{ fontWeight: 900, color: '#0f172a', mb: 1.5, fontSize: { xs: '1.9rem', md: '2.6rem' } }}>
              Run Your Entire Business in One Unified ERP
            </Typography>
            <Typography variant="body1" color="text.secondary" sx={{ maxWidth: 620, mx: 'auto', mb: 4 }}>
              Sales, Quotations, Dual-Currency Invoicing, Warehouse Inventory, Projects, Field Maintenance, Inspection Reports, HR &amp; Payroll — built for fast-moving teams.
            </Typography>

            <Box sx={{ display: 'flex', justifyContent: 'center', gap: 2, flexWrap: 'wrap', mb: 2 }}>
              <Button
                variant="contained"
                size="large"
                startIcon={<RocketLaunchIcon />}
                onClick={() => setStep(1)}
                sx={{ px: 4, py: 1.4, bgcolor: '#30368a', '&:hover': { bgcolor: '#202a5a' }, fontWeight: 800, textTransform: 'none', fontSize: '1rem', borderRadius: 2 }}
              >
                Start 7-Day Free Trial
              </Button>
              <Button
                variant="outlined"
                size="large"
                startIcon={<LoginIcon />}
                onClick={() => navigate('/Loginadmin')}
                sx={{ px: 4, py: 1.4, borderColor: '#30368a', color: '#30368a', fontWeight: 800, textTransform: 'none', fontSize: '1rem', borderRadius: 2 }}
              >
                Sign In
              </Button>
            </Box>
            <Box sx={{ mb: 3 }}>
              <Button
                type="button"
                variant="text"
                size="small"
                onClick={() => {
                  setSignupResult({ email: '', loginUsername: '', companyCode: '', hasPassword: false });
                  setStep(4);
                }}
                sx={{ textTransform: 'none', fontWeight: 700, color: '#30368a' }}
              >
                Already registered? Enter verification code
              </Button>
            </Box>

            <Divider sx={{ my: 3 }} />
            <Grid container spacing={2} textAlign="left">
              {[
                { title: 'Zero Company Code Login', desc: 'Every user gets a globally unique login username — sign in directly from Web, Windows, or Android.' },
                { title: 'Modular Licensing', desc: 'Pick only the modules your team needs today and scale seamlessly as you grow.' },
                { title: 'International Dual Currency', desc: 'Configure any primary & secondary currencies, tax rules, and legal registration fields.' },
              ].map((feat) => (
                <Grid item xs={12} md={4} key={feat.title}>
                  <Typography variant="subtitle2" fontWeight={800} color="#1e3a8a" gutterBottom>{feat.title}</Typography>
                  <Typography variant="body2" color="text.secondary">{feat.desc}</Typography>
                </Grid>
              ))}
            </Grid>
          </Paper>
        )}

        {/* PAGE 2 — REGISTRATION */}
        {step === 1 && (
          <Paper elevation={6} sx={{ p: { xs: 3, md: 4 }, borderRadius: 3 }}>
            <Box component="form" autoComplete="off" className="no-uppercase" onSubmit={(e) => { e.preventDefault(); if (canProceedRegistration) setStep(2); }}>
            <Typography variant="h5" fontWeight={800} color="#0f172a" gutterBottom>
              Create Your GG ERP Workspace
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
              Tell us about your company and choose your globally unique Login Username.
            </Typography>

            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <TextField fullWidth required size="small" label="Company Name" autoComplete="organization" value={companyName} onChange={(e) => setCompanyName(e.target.value)} />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField fullWidth required size="small" label="Contact Full Name" autoComplete="name" value={contactName} onChange={(e) => setContactName(e.target.value)} />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField fullWidth required size="small" type="email" label="Work Email (for OTP Verification)" autoComplete="off" inputProps={{ autoComplete: 'off', style: { textTransform: 'none' } }} value={email} onChange={(e) => setEmail(e.target.value)} />
              </Grid>
              <Grid item xs={12} sm={6}>
                <Autocomplete
                  size="small"
                  options={COUNTRY_DIAL_CODES}
                  getOptionLabel={(opt) => (typeof opt === 'string' ? opt : `${opt.name} (${opt.dialCode})`)}
                  value={COUNTRY_DIAL_CODES.find((c) => c.name === country) || null}
                  onChange={(_, newVal) => {
                    if (newVal) {
                      setCountry(newVal.name);
                      setDialCode(newVal.dialCode);
                    } else {
                      setCountry('');
                    }
                  }}
                  isOptionEqualToValue={(opt, val) => opt.code === val.code}
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      label="Country"
                      placeholder="Search country..."
                      inputProps={{ ...params.inputProps, autoComplete: 'off', style: { textTransform: 'none' } }}
                    />
                  )}
                />
              </Grid>
              <Grid item xs={12} sm={5}>
                <TextField
                  select
                  fullWidth
                  size="small"
                  label="Dial Code"
                  value={dialCode}
                  onChange={(e) => setDialCode(e.target.value)}
                >
                  {COUNTRY_DIAL_CODES.map((c) => (
                    <MenuItem key={`${c.code}-${c.dialCode}`} value={c.dialCode}>
                      {c.dialCode} ({c.code} - {c.name})
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>
              <Grid item xs={12} sm={7}>
                <TextField
                  fullWidth
                  size="small"
                  label="Phone Number"
                  placeholder="e.g. 999 000 111"
                  autoComplete="tel-national"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value.replace(/[^\d\s-]/g, ''))}
                  error={!phoneValidation.valid}
                  helperText={!phoneValidation.valid ? phoneValidation.error : 'Digits only (6–15 digits)'}
                  inputProps={{ inputMode: 'tel', maxLength: 20, style: { textTransform: 'none' } }}
                />
              </Grid>
              <Grid item xs={12}>
                <Box sx={{ display: 'flex', gap: 1.25, alignItems: 'flex-start', flexWrap: { xs: 'wrap', sm: 'nowrap' } }}>
                  <TextField
                    fullWidth
                    required
                    size="small"
                    name="new-workspace-login-username"
                    autoComplete="off"
                    label="Desired Login Username (Globally Unique)"
                    placeholder="e.g. alex.cedar"
                    value={loginUsername}
                    onChange={(e) => setLoginUsername(e.target.value.toLowerCase().replace(/\s+/g, '.'))}
                    error={usernameStatus.available === false}
                    helperText={
                      usernameStatus.checking
                        ? 'Checking availability across all companies...'
                        : usernameStatus.available === true
                          ? 'Available'
                          : usernameStatus.available === false
                            ? (usernameStatus.message || 'Already taken — choose another')
                            : 'Sign in with this username directly — no Company Code required.'
                    }
                    FormHelperTextProps={{
                      sx: {
                        color: usernameStatus.available === true ? '#15803d' : usernameStatus.available === false ? '#dc2626' : '#64748b',
                        fontWeight: usernameStatus.available !== null ? 700 : 400,
                      },
                    }}
                    sx={{ flex: 1, minWidth: 0 }}
                  />
                  <Button
                    type="button"
                    variant="outlined"
                    startIcon={<AutoFixHighIcon fontSize="small" />}
                    disabled={generatingUser}
                    onClick={handleAutoGenerate}
                    sx={{ flexShrink: 0, whiteSpace: 'nowrap', minHeight: 40, textTransform: 'none', borderColor: '#30368a', color: '#30368a', fontWeight: 700 }}
                  >
                    {generatingUser ? 'Generating...' : 'Auto-Generate'}
                  </Button>
                </Box>
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  required
                  size="small"
                  name="new-workspace-password"
                  autoComplete="new-password"
                  label="Password (min 8 characters)"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  error={password.length > 0 && password.length < 8}
                  helperText={password.length > 0 && password.length < 8 ? 'Minimum 8 characters required.' : ''}
                  inputProps={{ 'data-password-field': 'true', autoComplete: 'new-password', style: { textTransform: 'none' } }}
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton size="small" onClick={() => setShowPassword((p) => !p)} edge="end">
                          {showPassword ? <VisibilityOffIcon fontSize="small" /> : <VisibilityIcon fontSize="small" />}
                        </IconButton>
                      </InputAdornment>
                    ),
                  }}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  required
                  size="small"
                  name="new-workspace-confirm-password"
                  autoComplete="new-password"
                  label="Confirm Password"
                  type={showPassword ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  error={confirmPassword.length > 0 && confirmPassword !== password}
                  helperText={confirmPassword.length > 0 && confirmPassword !== password ? 'Passwords do not match.' : ''}
                  inputProps={{ 'data-password-field': 'true', autoComplete: 'new-password', style: { textTransform: 'none' } }}
                />
              </Grid>
            </Grid>

            <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 3 }}>
              <Button type="button" startIcon={<ArrowBackIcon />} onClick={() => setStep(0)}>Back</Button>
              <Button
                type="submit"
                variant="contained"
                endIcon={<ArrowForwardIcon />}
                disabled={!canProceedRegistration}
                sx={{ bgcolor: '#30368a', '&:hover': { bgcolor: '#202a5a' }, textTransform: 'none', fontWeight: 700 }}
              >
                Choose Trial Bundle
              </Button>
            </Box>
            </Box>
          </Paper>
        )}

        {/* PAGE 3 — CHOOSE TRIAL BUNDLE */}
        {step === 2 && (
          <Paper elevation={6} sx={{ p: { xs: 3, md: 4 }, borderRadius: 3 }}>
            <Typography variant="h5" fontWeight={800} color="#0f172a" gutterBottom>
              Choose Your 7-Day Free Trial Bundle
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
              Select the module bundle you want to test during your 7-day trial. You can customize or expand modules anytime.
            </Typography>

            <Grid container spacing={2}>
              {bundles.map((b) => {
                const active = selectedBundleId === b.id;
                return (
                  <Grid item xs={12} sm={6} key={b.id}>
                    <Paper
                      variant="outlined"
                      onClick={() => setSelectedBundleId(b.id)}
                      sx={{
                        p: 2.25,
                        height: '100%',
                        borderRadius: 2.5,
                        cursor: 'pointer',
                        border: active ? '2px solid #30368a' : '1px solid #cbd5e1',
                        bgcolor: active ? '#eef2ff' : '#fff',
                        transition: 'all 0.15s ease',
                        '&:hover': { borderColor: '#30368a' },
                      }}
                    >
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 0.75 }}>
                        <Typography variant="subtitle1" fontWeight={800} color="#1e3a8a">{b.name}</Typography>
                        {active && <CheckCircleIcon sx={{ color: '#30368a' }} fontSize="small" />}
                      </Box>
                      <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>{b.tagline}</Typography>
                      <Typography variant="subtitle2" fontWeight={800} color="#0f172a" sx={{ mb: 1 }}>
                        From ${b.baseMonthlyPrice}/mo + ${b.perUserMonthlyPrice}/user
                      </Typography>
                      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                        {(b.modules || []).slice(0, 6).map((m) => (
                          <Chip key={m} label={m} size="small" sx={{ height: 20, fontSize: '0.68rem', bgcolor: '#fff', border: '1px solid #e2e8f0' }} />
                        ))}
                        {(b.modules || []).length > 6 && (
                          <Chip label={`+${b.modules.length - 6} more`} size="small" sx={{ height: 20, fontSize: '0.68rem', bgcolor: '#dbeafe', color: '#1d4ed8', fontWeight: 700 }} />
                        )}
                      </Box>
                    </Paper>
                  </Grid>
                );
              })}
            </Grid>

            <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 3 }}>
              <Button startIcon={<ArrowBackIcon />} onClick={() => setStep(1)}>Back</Button>
              <Button
                variant="contained"
                endIcon={<ArrowForwardIcon />}
                onClick={() => setStep(3)}
                sx={{ bgcolor: '#30368a', '&:hover': { bgcolor: '#202a5a' }, textTransform: 'none', fontWeight: 700 }}
              >
                Pricing Calculator
              </Button>
            </Box>
          </Paper>
        )}

        {/* PAGE 4 — PRICING CALCULATOR & ACTIVATE */}
        {step === 3 && (
          <Paper elevation={6} sx={{ p: { xs: 3, md: 4 }, borderRadius: 3 }}>
            <Typography variant="h5" fontWeight={800} color="#0f172a" gutterBottom>
              Transparent Pricing Calculator
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
              Estimate your post-trial subscription by team size and bundle. Your first 7 days are <strong>$0.00</strong> (up to 3 trial users).
            </Typography>

            <Grid container spacing={3}>
              <Grid item xs={12} md={7}>
                <Box sx={{ mb: 3 }}>
                  <Typography variant="subtitle2" fontWeight={700} gutterBottom>
                    Number of Active Users: <strong>{plannedUsers}</strong>
                  </Typography>
                  <Slider
                    value={plannedUsers}
                    min={1}
                    max={50}
                    step={1}
                    valueLabelDisplay="auto"
                    onChange={(_, val) => setPlannedUsers(Number(val) || 1)}
                    sx={{ color: '#30368a' }}
                  />
                  <Typography variant="caption" color="text.secondary">
                    7-Day Free Trial includes up to 3 active users; full seat count unlocks upon activation.
                  </Typography>
                </Box>

                <Box sx={{ mb: 2 }}>
                  <Typography variant="subtitle2" fontWeight={700} gutterBottom>
                    Billing Cycle
                  </Typography>
                  <ToggleButtonGroup
                    exclusive
                    size="small"
                    value={billingCycle}
                    onChange={(_, v) => v && setBillingCycle(v)}
                  >
                    <ToggleButton value="monthly" sx={{ textTransform: 'none', fontWeight: 700, px: 2.5 }}>
                      Monthly
                    </ToggleButton>
                    <ToggleButton value="annual" sx={{ textTransform: 'none', fontWeight: 700, px: 2.5 }}>
                      Annual (Save {annualDiscountPercent}%)
                    </ToggleButton>
                  </ToggleButtonGroup>
                </Box>
              </Grid>

              <Grid item xs={12} md={5}>
                <Paper variant="outlined" sx={{ p: 2.5, borderRadius: 2.5, bgcolor: '#f8fafc', borderColor: '#cbd5e1' }}>
                  <Typography variant="subtitle2" fontWeight={800} color="#1e3a8a" gutterBottom>
                    Plan Summary
                  </Typography>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.75 }}>
                    <Typography variant="body2" color="text.secondary">Bundle ({selectedBundle?.name})</Typography>
                    <Typography variant="body2" fontWeight={700}>${pricing.base}/mo</Typography>
                  </Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.75 }}>
                    <Typography variant="body2" color="text.secondary">{pricing.seats} Users × ${pricing.perUser}/mo</Typography>
                    <Typography variant="body2" fontWeight={700}>${pricing.seats * pricing.perUser}/mo</Typography>
                  </Box>
                  {billingCycle === 'annual' && (
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.75 }}>
                      <Typography variant="body2" color="success.main">Annual Discount ({annualDiscountPercent}%)</Typography>
                      <Typography variant="body2" fontWeight={700} color="success.main">
                        -${(pricing.monthlySubtotal - pricing.effectiveMonthly).toFixed(2)}/mo
                      </Typography>
                    </Box>
                  )}
                  <Divider sx={{ my: 1.5 }} />
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', mb: 0.5 }}>
                    <Typography variant="subtitle2" fontWeight={800}>After 7-Day Trial</Typography>
                    <Typography variant="h6" fontWeight={900} color="#30368a">
                      ${pricing.effectiveMonthly.toFixed(2)}/mo
                    </Typography>
                  </Box>
                  {billingCycle === 'annual' && (
                    <Typography variant="caption" color="text.secondary" display="block" textAlign="right">
                      Billed ${pricing.annualTotal.toFixed(2)}/year
                    </Typography>
                  )}
                  <Chip
                    label="Due Today: $0.00 (7-Day Free Trial)"
                    color="success"
                    size="small"
                    sx={{ mt: 1.5, width: '100%', fontWeight: 800 }}
                  />
                </Paper>
              </Grid>
            </Grid>

            {submitError && <Alert severity="error" sx={{ mt: 2 }}>{submitError}</Alert>}

            <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 3 }}>
              <Button startIcon={<ArrowBackIcon />} disabled={submitting} onClick={() => setStep(2)}>Back</Button>
              <Button
                variant="contained"
                size="large"
                disabled={submitting}
                startIcon={submitting ? <CircularProgress size={18} color="inherit" /> : <RocketLaunchIcon />}
                onClick={handleActivateTrial}
                sx={{ bgcolor: '#30368a', '&:hover': { bgcolor: '#202a5a' }, textTransform: 'none', fontWeight: 800, px: 3.5 }}
              >
                {submitting ? 'Creating Workspace...' : 'Activate 7-Day Trial & Send OTP'}
              </Button>
            </Box>
          </Paper>
        )}

        {/* STEP 4 — EMAIL OTP VERIFICATION */}
        {step === 4 && (
          <Paper elevation={6} sx={{ p: { xs: 3, md: 4 }, borderRadius: 3, textAlign: 'center' }}>
            <VerifiedUserIcon sx={{ fontSize: 48, color: '#30368a', mb: 1 }} />
            <Typography variant="h5" fontWeight={800} gutterBottom>
              Verify Your Email Address
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2.5 }}>
              {signupResult?.message ||
                (signupResult?.email || email
                  ? `Enter the 6-digit verification code sent to ${signupResult?.email || email}.`
                  : 'Enter your registered Email or Login Username and the 6-digit verification code.')}
            </Typography>
            {(signupResult?.loginUsername || loginUsername) && (
              <Paper variant="outlined" sx={{ p: 1.5, mb: 2.5, bgcolor: '#f8fafc', display: 'inline-block' }}>
                <Typography variant="caption" color="text.secondary">
                  Your Login Username: <strong><code>{signupResult?.loginUsername || loginUsername}</code></strong>
                </Typography>
              </Paper>
            )}

            <Box component="form" autoComplete="off" className="no-uppercase" onSubmit={handleVerifyOtp} sx={{ maxWidth: 360, mx: 'auto', display: 'flex', flexDirection: 'column', gap: 1.5 }}>
              {(!signupResult?.email && !signupResult?.loginUsername && !signupResult?.companyCode) && (
                <TextField
                  required
                  fullWidth
                  size="small"
                  autoComplete="off"
                  label="Registered Email or Login Username"
                  placeholder="e.g. junior or name@company.com"
                  value={otpIdentifier}
                  onChange={(e) => setOtpIdentifier(e.target.value)}
                />
              )}
              <TextField
                required
                fullWidth
                size="small"
                autoComplete="one-time-code"
                label="6-Digit Verification Code (OTP)"
                placeholder="123456"
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value)}
                inputProps={{ maxLength: 8, style: { textAlign: 'center', letterSpacing: '4px', fontWeight: 800 } }}
              />
              {!signupResult?.hasPassword && (
                <>
                  <TextField
                    required
                    fullWidth
                    size="small"
                    name="otp-new-password"
                    autoComplete="new-password"
                    label="Set Your Password (min 8 characters)"
                    type={showOtpPassword ? 'text' : 'password'}
                    value={otpNewPassword}
                    onChange={(e) => setOtpNewPassword(e.target.value)}
                    error={otpNewPassword.length > 0 && otpNewPassword.length < 8}
                    helperText={otpNewPassword.length > 0 && otpNewPassword.length < 8 ? 'Minimum 8 characters required.' : ''}
                    inputProps={{ 'data-password-field': 'true', autoComplete: 'new-password', style: { textTransform: 'none' } }}
                    InputProps={{
                      endAdornment: (
                        <InputAdornment position="end">
                          <IconButton size="small" onClick={() => setShowOtpPassword((p) => !p)} edge="end">
                            {showOtpPassword ? <VisibilityOffIcon fontSize="small" /> : <VisibilityIcon fontSize="small" />}
                          </IconButton>
                        </InputAdornment>
                      ),
                    }}
                  />
                  <TextField
                    required
                    fullWidth
                    size="small"
                    name="otp-confirm-password"
                    autoComplete="new-password"
                    label="Confirm Password"
                    type={showOtpPassword ? 'text' : 'password'}
                    value={otpConfirmPassword}
                    onChange={(e) => setOtpConfirmPassword(e.target.value)}
                    error={otpConfirmPassword.length > 0 && otpConfirmPassword !== otpNewPassword}
                    helperText={otpConfirmPassword.length > 0 && otpConfirmPassword !== otpNewPassword ? 'Passwords do not match.' : ''}
                    inputProps={{ 'data-password-field': 'true', autoComplete: 'new-password', style: { textTransform: 'none' } }}
                  />
                </>
              )}
              {otpError && <Alert severity="error">{otpError}</Alert>}
              <Button
                type="submit"
                variant="contained"
                disabled={verifyingOtp}
                sx={{ bgcolor: '#30368a', '&:hover': { bgcolor: '#202a5a' }, textTransform: 'none', fontWeight: 800 }}
              >
                {verifyingOtp ? 'Verifying...' : 'Verify & Activate Workspace'}
              </Button>
              <Button
                type="button"
                variant="text"
                size="small"
                disabled={resendCooldown > 0 || resendingOtp}
                onClick={handleResendOtp}
                data-testid="resend-otp-button"
                sx={{ textTransform: 'none', fontWeight: 700, color: '#30368a' }}
              >
                {resendingOtp
                  ? 'Sending new code...'
                  : resendCooldown > 0
                    ? `Resend code in ${resendCooldown}s`
                    : 'Resend Verification Code'}
              </Button>
              {resendMessage && <Alert severity="success">{resendMessage}</Alert>}
              {resendError && <Alert severity="error">{resendError}</Alert>}
              <Button
                type="button"
                variant="text"
                size="small"
                onClick={handleCancelPendingVerification}
                sx={{ textTransform: 'none', color: '#64748b', fontSize: '0.78rem' }}
              >
                Back to Welcome / Start Over
              </Button>
            </Box>
          </Paper>
        )}

        {/* STEP 5 — ACTIVATED */}
        {step === 5 && (
          <Paper elevation={6} sx={{ p: { xs: 3, md: 5 }, borderRadius: 3, textAlign: 'center' }}>
            <CheckCircleIcon sx={{ fontSize: 56, color: '#16a34a', mb: 1 }} />
            <Typography variant="h4" fontWeight={900} color="#0f172a" gutterBottom>
              Your 7-Day Free Trial is Active!
            </Typography>
            <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
              Sign in with your Login Username <strong><code>{signupResult?.loginUsername || loginUsername || otpIdentifier}</code></strong> and the password you set.
            </Typography>
            <Button
              variant="contained"
              size="large"
              startIcon={<LoginIcon />}
              onClick={() => navigate('/Loginadmin')}
              sx={{ bgcolor: '#30368a', '&:hover': { bgcolor: '#202a5a' }, px: 4, fontWeight: 800, textTransform: 'none' }}
            >
              Sign In Now
            </Button>
          </Paper>
        )}
      </Container>
    </Box>
  );
}
