import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import dayjs from 'dayjs';
import { useSelector } from 'react-redux';
import {
  Box,
  Container,
  Typography,
  Paper,
  Grid,
  TextField,
  Button,
  IconButton,
  Divider,
  MenuItem,
  CircularProgress,
  Alert,
  Chip,
  Autocomplete
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import AddIcon from '@mui/icons-material/Add';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import PhotoCameraIcon from '@mui/icons-material/PhotoCamera';
import SaveIcon from '@mui/icons-material/Save';
import BuildCircleIcon from '@mui/icons-material/BuildCircle';
import { selectCurrentUser } from '../../../features/auth/authSlice';
import { ENDPOINT_URL } from '../../../apiConfig';
import { cachedGet } from '../../../utils/apiCache';
import { getTechnicianDailyReportPermissions } from '../../../utils/permissionUtils';
import { compressImageFile, resolveInspectionPhotoUrl } from '../../../utils/inspectionPhotoUtils';

const CATEGORY_OPTIONS = [
  { value: 'maintenance', label: 'Maintenance Order (M-)' },
  { value: 'project', label: 'Project (P-)' },
  { value: 'invoice', label: 'Invoice (INV-)' },
  { value: 'other', label: 'Others (Shop / Vehicle Prep / Standby / Unscheduled)' }
];

const PROGRESS_STATUS_OPTIONS = [
  'Completed',
  'In Progress',
  'Needs Follow-up / Parts',
  'Rescheduled'
];

const createEmptyEntry = () => ({
  category: 'maintenance',
  linkedRecordId: null,
  linkedRecordNumber: '',
  customerId: null,
  customerName: '',
  workDone: '',
  progressStatus: 'In Progress',
  materialsNote: '',
  photos: []
});

function TechnicianDailyReportForm() {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditing = Boolean(id);
  const user = useSelector(selectCurrentUser);

  const [grantAccessDoc, setGrantAccessDoc] = useState(null);
  const [accessLoaded, setAccessLoaded] = useState(false);
  const [companyBranches, setCompanyBranches] = useState([]);
  const [employees, setEmployees] = useState([]);

  const [reportDate, setReportDate] = useState(dayjs().format('YYYY-MM-DD'));
  const [branch, setBranch] = useState(() => {
    const saved = localStorage.getItem('selectedBranch');
    return saved && saved !== 'ALL' && saved !== 'All' ? saved : 'HQ';
  });
  const [technicianId, setTechnicianId] = useState(null);
  const [technicianName, setTechnicianName] = useState('');
  const [entries, setEntries] = useState([createEmptyEntry()]);

  const [activeJobs, setActiveJobs] = useState({ maintenance: [], project: [], invoice: [] });
  const [loadingJobs, setLoadingJobs] = useState(false);
  const [loading, setLoading] = useState(isEditing);
  const [saving, setSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  // Hoisted PaperComponent per Rules 183/188/189
  const AutocompletePaper = useCallback((props) => <Paper elevation={4} {...props} />, []);

  const userName = user?.data?.userName || '';
  const userRoleUpper = String(user?.data?.role || '').trim().toUpperCase();
  const isElevatedAdmin = userName === 'GG' || userRoleUpper === 'CEO' || userRoleUpper === 'ADMIN';

  // Load Grant Access, real Company Branches, and Employees (for admin selector)
  useEffect(() => {
    let active = true;
    const loadMeta = async () => {
      try {
        const storedUserId = localStorage.getItem('user');
        const [grantRes, profileRes, empRes] = await Promise.all([
          cachedGet(`${ENDPOINT_URL}/grantAccess`).catch(() => ({ data: { data: [] } })),
          cachedGet(`${ENDPOINT_URL}/companyProfile`).catch(() => ({ data: { data: [] } })),
          isElevatedAdmin
            ? cachedGet(`${ENDPOINT_URL}/employee`).catch(() => ({ data: { data: [] } }))
            : Promise.resolve({ data: { data: [] } })
        ]);
        if (!active) return;

        const list = grantRes?.data?.data || [];
        const matched = list.find(
          (row) =>
            row.userID === (user?.data?.id || storedUserId) ||
            (row.employeeName || '').trim().toLowerCase() === userName.trim().toLowerCase()
        );
        setGrantAccessDoc(matched || null);

        const profile = Array.isArray(profileRes?.data?.data) ? profileRes.data.data[0] : null;
        const rawBranches = Array.isArray(profile?.branches) ? profile.branches : [];
        const normalized = rawBranches
          .map((b) => {
            const bId = String(b?.branchId || b?.branchCode || b?.branchName || '').trim();
            const bName = String(b?.branchName || b?.branchId || '').trim();
            return bId ? { branchId: bId, branchName: bName || bId } : null;
          })
          .filter(Boolean);
        setCompanyBranches(normalized.length > 0 ? normalized : [{ branchId: 'HQ', branchName: 'HEADQUARTERS' }]);

        const empList = Array.isArray(empRes?.data?.data) ? empRes.data.data : [];
        const activeTechs = empList.filter((e) => {
          const st = String(e?.status || '').trim().toLowerCase();
          return !st || st === 'employed' || st === 'active';
        });
        setEmployees(activeTechs);
      } catch (err) {
        console.error('Error loading TDR metadata:', err);
        if (active) setCompanyBranches([{ branchId: 'HQ', branchName: 'HEADQUARTERS' }]);
      } finally {
        if (active) setAccessLoaded(true);
      }
    };
    loadMeta();
    return () => { active = false; };
  }, [user?.data?.id, userName, isElevatedAdmin]);

  const tdrPerms = useMemo(
    () => getTechnicianDailyReportPermissions(user?.data || user, grantAccessDoc),
    [user, grantAccessDoc]
  );
  const canSaveReport = isEditing ? tdrPerms.canEdit : tdrPerms.canCreate;

  // Dynamic real branches scoped to user's assigned branches (no hardcoded branches)
  const allowedBranches = useMemo(() => {
    const allBranches = companyBranches.length > 0 ? companyBranches : [{ branchId: 'HQ', branchName: 'HEADQUARTERS' }];
    if (userName === 'GG') return allBranches;

    const assignedRaw = Array.isArray(grantAccessDoc?.branches)
      ? grantAccessDoc.branches.map((b) => String(b || '').trim()).filter(Boolean)
      : [];

    if (assignedRaw.length > 0) {
      const assignedLower = new Set(assignedRaw.map((b) => b.toLowerCase()));
      const matched = allBranches.filter(
        (b) => assignedLower.has(b.branchId.toLowerCase()) || assignedLower.has(b.branchName.toLowerCase())
      );
      if (matched.length > 0) return matched;
      return assignedRaw.map((b) => ({ branchId: b, branchName: b }));
    }

    if (isElevatedAdmin) return allBranches;

    const saved = localStorage.getItem('selectedBranch');
    const fallbackId = saved && saved !== 'ALL' && saved !== 'All' ? saved : allBranches[0].branchId;
    const found = allBranches.find((b) => b.branchId === fallbackId || b.branchName === fallbackId);
    return found ? [found] : [allBranches[0]];
  }, [companyBranches, grantAccessDoc, userName, isElevatedAdmin]);

  // Auto-fill Technician & Branch on Create
  useEffect(() => {
    if (!isEditing && userName) {
      setTechnicianName((prev) => prev || userName);
      setTechnicianId((prev) => prev || user?.data?.id || null);
    }
  }, [isEditing, userName, user?.data?.id]);

  useEffect(() => {
    if (!accessLoaded || allowedBranches.length === 0) return;
    setBranch((prev) => {
      if (isEditing && prev) return prev;
      if (allowedBranches.length === 1) return allowedBranches[0].branchId;
      const valid = allowedBranches.some((b) => b.branchId === prev);
      return valid ? prev : allowedBranches[0].branchId;
    });
  }, [accessLoaded, allowedBranches, isEditing]);

  // Load existing report if editing
  useEffect(() => {
    if (!isEditing || !id) return;
    let active = true;
    const fetchReport = async () => {
      try {
        setLoading(true);
        const res = await axios.get(`${ENDPOINT_URL}/technician-daily-reports/${id}`);
        if (!active) return;
        const data = res?.data?.data;
        if (data) {
          setReportDate(data.reportDate ? dayjs(data.reportDate).format('YYYY-MM-DD') : dayjs().format('YYYY-MM-DD'));
          setBranch(data.branch || data.branchId || 'HQ');
          setTechnicianId(data.technicianId || null);
          setTechnicianName(data.technicianName || '');
          setEntries(
            Array.isArray(data.entries) && data.entries.length > 0
              ? data.entries.map((e) => ({
                  category: e.category || 'other',
                  linkedRecordId: e.linkedRecordId || null,
                  linkedRecordNumber: e.linkedRecordNumber || '',
                  customerId: e.customerId || null,
                  customerName: e.customerName || '',
                  workDone: e.workDone || '',
                  progressStatus: e.progressStatus || 'In Progress',
                  materialsNote: e.materialsNote || '',
                  photos: Array.isArray(e.photos) ? e.photos : []
                }))
              : [createEmptyEntry()]
          );
        }
      } catch (err) {
        if (active) setErrorMessage(err?.response?.data?.error || 'Failed to load daily report.');
      } finally {
        if (active) setLoading(false);
      }
    };
    fetchReport();
    return () => { active = false; };
  }, [id, isEditing]);

  // Fetch branch-scoped active-only jobs whenever branch or technician changes
  useEffect(() => {
    if (!accessLoaded || !branch) return;
    let active = true;
    const fetchActiveJobs = async () => {
      try {
        setLoadingJobs(true);
        const params = new URLSearchParams();
        params.set('branch', branch);
        if (technicianName && technicianName.trim()) {
          params.set('technicianName', technicianName.trim());
        }
        const res = await axios.get(`${ENDPOINT_URL}/technician-daily-reports/active-jobs?${params.toString()}`);
        if (active && res?.data?.data) {
          setActiveJobs({
            maintenance: Array.isArray(res.data.data.maintenance) ? res.data.data.maintenance : [],
            project: Array.isArray(res.data.data.project) ? res.data.data.project : [],
            invoice: Array.isArray(res.data.data.invoice) ? res.data.data.invoice : []
          });
        }
      } catch (err) {
        console.error('Error fetching active jobs for TDR:', err);
      } finally {
        if (active) setLoadingJobs(false);
      }
    };
    fetchActiveJobs();
    return () => { active = false; };
  }, [accessLoaded, branch, technicianName]);

  const employeeOptions = useMemo(() => {
    return (employees || []).map((e) => ({
      _id: e._id,
      name: String(e.employeeName || '').trim(),
      department: String(e.department || '').trim()
    })).filter((e) => e.name);
  }, [employees]);

  const handleEntryChange = (idx, field, value) => {
    setEntries((prev) => prev.map((entry, i) => {
      if (i !== idx) return entry;
      if (field === 'category') {
        return {
          ...entry,
          category: value,
          linkedRecordId: null,
          linkedRecordNumber: '',
          customerId: value === 'other' ? null : entry.customerId,
          customerName: value === 'other' ? '' : entry.customerName
        };
      }
      return { ...entry, [field]: value };
    }));
  };

  const handleSelectLinkedJob = (idx, jobOption) => {
    setEntries((prev) => prev.map((entry, i) => {
      if (i !== idx) return entry;
      if (!jobOption) {
        return {
          ...entry,
          linkedRecordId: null,
          linkedRecordNumber: '',
          customerId: null,
          customerName: ''
        };
      }
      return {
        ...entry,
        linkedRecordId: jobOption._id || null,
        linkedRecordNumber: jobOption.recordNumber || '',
        customerId: jobOption.customerId || null,
        customerName: jobOption.customerName || ''
      };
    }));
  };

  const handleAddEntry = () => {
    setEntries((prev) => [...prev, createEmptyEntry()]);
  };

  const handleRemoveEntry = (idx) => {
    setEntries((prev) => (prev.length <= 1 ? prev : prev.filter((_, i) => i !== idx)));
  };

  const handlePhotoUpload = async (idx, fileList) => {
    if (!fileList || fileList.length === 0) return;
    setErrorMessage('');
    try {
      const compressedList = [];
      for (const file of Array.from(fileList)) {
        const dataUrl = await compressImageFile(file, 1400, 0.78);
        if (dataUrl) compressedList.push(dataUrl);
      }
      if (compressedList.length > 0) {
        setEntries((prev) => prev.map((entry, i) => (
          i === idx ? { ...entry, photos: [...(entry.photos || []), ...compressedList] } : entry
        )));
      }
    } catch (err) {
      setErrorMessage(err?.message || 'Failed to compress selected image(s).');
    }
  };

  const handleRemovePhoto = (entryIdx, photoIdx) => {
    setEntries((prev) => prev.map((entry, i) => (
      i === entryIdx
        ? { ...entry, photos: (entry.photos || []).filter((_, pIdx) => pIdx !== photoIdx) }
        : entry
    )));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    if (!canSaveReport) {
      setErrorMessage('You do not have permission to save Technician Daily Reports.');
      return;
    }

    for (let i = 0; i < entries.length; i++) {
      if (!String(entries[i].workDone || '').trim()) {
        setErrorMessage(`Job Entry #${i + 1}: Please describe the work done.`);
        return;
      }
      if (entries[i].category !== 'other' && !entries[i].linkedRecordId) {
        setErrorMessage(`Job Entry #${i + 1}: Please select an active ${entries[i].category} record or switch Category to Others.`);
        return;
      }
    }

    const payload = {
      reportDate,
      branch,
      technicianId: technicianId || undefined,
      technicianName: technicianName || userName,
      entries: entries.map((entry) => ({
        category: entry.category,
        linkedRecordId: entry.category === 'other' ? null : entry.linkedRecordId,
        linkedRecordNumber: entry.category === 'other' ? '' : entry.linkedRecordNumber,
        customerId: entry.customerId || null,
        customerName: entry.customerName || '',
        workDone: String(entry.workDone || '').trim(),
        progressStatus: entry.progressStatus || 'In Progress',
        materialsNote: String(entry.materialsNote || '').trim(),
        photos: Array.isArray(entry.photos) ? entry.photos : []
      }))
    };

    try {
      setSaving(true);
      if (isEditing) {
        await axios.put(`${ENDPOINT_URL}/technician-daily-reports/${id}`, payload);
        setSuccessMessage('Technician Daily Report updated successfully.');
      } else {
        await axios.post(`${ENDPOINT_URL}/technician-daily-reports`, payload);
        setSuccessMessage('Technician Daily Report submitted successfully.');
      }
      setTimeout(() => navigate('/TechnicianDailyReportView'), 600);
    } catch (err) {
      setErrorMessage(err?.response?.data?.error || 'Failed to save Technician Daily Report.');
    } finally {
      setSaving(false);
    }
  };

  const handleBack = () => {
    if (window.opener && window.history.length <= 1) {
      window.close();
    } else {
      navigate('/TechnicianDailyReportView');
    }
  };

  if (loading || !accessLoaded) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: '#f4f6f8', py: 3 }}>
      <Container maxWidth="lg">
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2, flexWrap: 'wrap', gap: 1 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Button variant="outlined" startIcon={<ArrowBackIcon />} onClick={handleBack}>
              Back
            </Button>
            <BuildCircleIcon sx={{ color: '#30368a', fontSize: 28 }} />
            <Typography variant="h5" sx={{ fontWeight: 700, color: '#1e293b' }}>
              {isEditing ? 'Edit Technician Daily Report' : 'New Technician Daily Report'}
            </Typography>
          </Box>
        </Box>

        {!canSaveReport && (
          <Alert severity="error" sx={{ mb: 2 }}>
            You do not have Grant Access permission to {isEditing ? 'edit' : 'create'} Technician Daily Reports.
          </Alert>
        )}
        {errorMessage && (
          <Alert severity="error" sx={{ mb: 2 }} onClose={() => setErrorMessage('')}>
            {errorMessage}
          </Alert>
        )}
        {successMessage && (
          <Alert severity="success" sx={{ mb: 2 }}>
            {successMessage}
          </Alert>
        )}

        <form onSubmit={handleSubmit}>
          {/* Header Card */}
          <Paper sx={{ p: 3, mb: 3, borderRadius: 2 }}>
            <Typography variant="subtitle1" sx={{ fontWeight: 700, color: '#30368a', mb: 2 }}>
              Report Header
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={4}>
                <TextField
                  label="Report Date"
                  type="date"
                  fullWidth
                  size="small"
                  required
                  value={reportDate}
                  onChange={(e) => setReportDate(e.target.value)}
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>

              <Grid item xs={12} sm={4}>
                {isElevatedAdmin && employeeOptions.length > 0 ? (
                  <Autocomplete
                    size="small"
                    PaperComponent={AutocompletePaper}
                    options={employeeOptions}
                    getOptionLabel={(opt) => (typeof opt === 'string' ? opt : opt.name)}
                    value={employeeOptions.find((e) => e.name.toLowerCase() === String(technicianName || '').toLowerCase()) || null}
                    onChange={(e, val) => {
                      setTechnicianName(val ? val.name : userName);
                      setTechnicianId(val ? val._id : (user?.data?.id || null));
                    }}
                    renderInput={(params) => (
                      <TextField {...params} label="Technician" required />
                    )}
                  />
                ) : (
                  <TextField
                    label="Technician"
                    fullWidth
                    size="small"
                    value={technicianName || userName}
                    InputProps={{ readOnly: true }}
                    helperText="Auto-locked to logged-in technician"
                  />
                )}
              </Grid>

              <Grid item xs={12} sm={4}>
                {allowedBranches.length <= 1 ? (
                  <TextField
                    label="Branch"
                    fullWidth
                    size="small"
                    value={
                      allowedBranches[0]
                        ? `${allowedBranches[0].branchId} — ${allowedBranches[0].branchName}`
                        : branch
                    }
                    InputProps={{ readOnly: true }}
                    helperText="Auto-scoped to your assigned branch"
                  />
                ) : (
                  <TextField
                    select
                    label="Branch"
                    fullWidth
                    size="small"
                    value={branch}
                    onChange={(e) => setBranch(e.target.value)}
                  >
                    {allowedBranches.map((b) => (
                      <MenuItem key={b.branchId} value={b.branchId}>
                        {b.branchId} — {b.branchName}
                      </MenuItem>
                    ))}
                  </TextField>
                )}
              </Grid>
            </Grid>
          </Paper>

          {/* Job Entries */}
          {entries.map((entry, idx) => {
            const jobOptions = entry.category === 'maintenance'
              ? activeJobs.maintenance
              : entry.category === 'project'
                ? activeJobs.project
                : entry.category === 'invoice'
                  ? activeJobs.invoice
                  : [];

            const selectedJobOption = entry.linkedRecordId
              ? (
                  jobOptions.find((j) => String(j._id) === String(entry.linkedRecordId)) || {
                    _id: entry.linkedRecordId,
                    recordNumber: entry.linkedRecordNumber,
                    customerId: entry.customerId,
                    customerName: entry.customerName,
                    summary: '',
                    status: 'Linked'
                  }
                )
              : null;

            return (
              <Paper key={idx} sx={{ p: 3, mb: 2.5, borderRadius: 2, borderLeft: '4px solid #30368a' }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Chip label={`Job #${idx + 1}`} size="small" color="primary" sx={{ bgcolor: '#30368a' }} />
                    {entry.linkedRecordNumber && (
                      <Chip label={`Linked: ${entry.linkedRecordNumber}`} size="small" variant="outlined" color="primary" />
                    )}
                  </Box>
                  {entries.length > 1 && (
                    <IconButton color="error" size="small" onClick={() => handleRemoveEntry(idx)} title="Remove Job Entry">
                      <DeleteOutlineIcon fontSize="small" />
                    </IconButton>
                  )}
                </Box>

                <Grid container spacing={2}>
                  <Grid item xs={12} sm={4}>
                    <TextField
                      select
                      label="Job Category"
                      fullWidth
                      size="small"
                      value={entry.category}
                      onChange={(e) => handleEntryChange(idx, 'category', e.target.value)}
                    >
                      {CATEGORY_OPTIONS.map((opt) => (
                        <MenuItem key={opt.value} value={opt.value}>
                          {opt.label}
                        </MenuItem>
                      ))}
                    </TextField>
                  </Grid>

                  <Grid item xs={12} sm={8}>
                    {entry.category === 'other' ? (
                      <TextField
                        label="Client / Location / Context (Optional)"
                        fullWidth
                        size="small"
                        placeholder="e.g. Workshop, Vehicle Prep, Standby, Unscheduled Visit..."
                        value={entry.customerName}
                        onChange={(e) => handleEntryChange(idx, 'customerName', e.target.value)}
                      />
                    ) : (
                      <Autocomplete
                        size="small"
                        PaperComponent={AutocompletePaper}
                        loading={loadingJobs}
                        options={jobOptions}
                        value={selectedJobOption}
                        isOptionEqualToValue={(opt, val) => String(opt?._id) === String(val?._id)}
                        getOptionLabel={(opt) => {
                          if (!opt) return '';
                          const parts = [opt.recordNumber, opt.customerName, opt.summary].filter(Boolean);
                          return `${parts.join(' — ')}${opt.status ? ` [${opt.status}]` : ''}`;
                        }}
                        onChange={(e, val) => handleSelectLinkedJob(idx, val)}
                        noOptionsText={
                          loadingJobs
                            ? 'Loading active jobs...'
                            : `No active ${entry.category} records found in branch ${branch}`
                        }
                        renderInput={(params) => (
                          <TextField
                            {...params}
                            label={
                              entry.category === 'maintenance'
                                ? 'Active Assigned Maintenance Order (OPEN / PENDING / RESCHEDULED)'
                                : entry.category === 'project'
                                  ? 'Active Project (ON-GOING / PENDING)'
                                  : 'Active Invoice (SENT / PENDING)'
                            }
                            required
                          />
                        )}
                      />
                    )}
                  </Grid>

                  <Grid item xs={12} sm={8}>
                    <TextField
                      label="Work Done Today"
                      fullWidth
                      multiline
                      minRows={3}
                      required
                      placeholder="Describe the exact technical work performed, tests run, or site progress..."
                      value={entry.workDone}
                      onChange={(e) => handleEntryChange(idx, 'workDone', e.target.value)}
                    />
                  </Grid>

                  <Grid item xs={12} sm={4}>
                    <TextField
                      select
                      label="Progress Status"
                      fullWidth
                      size="small"
                      value={entry.progressStatus}
                      onChange={(e) => handleEntryChange(idx, 'progressStatus', e.target.value)}
                      sx={{ mb: 2 }}
                    >
                      {PROGRESS_STATUS_OPTIONS.map((st) => (
                        <MenuItem key={st} value={st}>
                          {st}
                        </MenuItem>
                      ))}
                    </TextField>

                    <TextField
                      label="Materials Used / Note (Optional)"
                      fullWidth
                      size="small"
                      multiline
                      minRows={2}
                      placeholder="Free-text note only (does NOT deduct stock)"
                      value={entry.materialsNote}
                      onChange={(e) => handleEntryChange(idx, 'materialsNote', e.target.value)}
                    />
                  </Grid>

                  {/* Photos Section */}
                  <Grid item xs={12}>
                    <Divider sx={{ my: 1 }} />
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap', mt: 1 }}>
                      <Button
                        variant="outlined"
                        component="label"
                        size="small"
                        startIcon={<PhotoCameraIcon />}
                      >
                        Add Work Photos
                        <input
                          type="file"
                          accept="image/*"
                          capture="environment"
                          multiple
                          hidden
                          onChange={(e) => {
                            handlePhotoUpload(idx, e.target.files);
                            e.target.value = '';
                          }}
                        />
                      </Button>
                      <Typography variant="caption" color="text.secondary">
                        Photos are compressed automatically. Linking a job here never alters its status, stock, or financials.
                      </Typography>
                    </Box>

                    {Array.isArray(entry.photos) && entry.photos.length > 0 && (
                      <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap', mt: 1.5 }}>
                        {entry.photos.map((photoUrl, pIdx) => (
                          <Box
                            key={pIdx}
                            sx={{
                              position: 'relative',
                              width: 96,
                              height: 96,
                              borderRadius: 1.5,
                              overflow: 'hidden',
                              border: '1px solid #cbd5e1'
                            }}
                          >
                            <img
                              src={resolveInspectionPhotoUrl(photoUrl)}
                              alt={`Job ${idx + 1} Photo ${pIdx + 1}`}
                              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                            />
                            <IconButton
                              size="small"
                              onClick={() => handleRemovePhoto(idx, pIdx)}
                              sx={{
                                position: 'absolute',
                                top: 2,
                                right: 2,
                                bgcolor: 'rgba(255,255,255,0.88)',
                                color: '#dc2626',
                                p: 0.3
                              }}
                            >
                              <DeleteOutlineIcon sx={{ fontSize: 16 }} />
                            </IconButton>
                          </Box>
                        ))}
                      </Box>
                    )}
                  </Grid>
                </Grid>
              </Paper>
            );
          })}

          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2, mt: 2 }}>
            <Button variant="outlined" startIcon={<AddIcon />} onClick={handleAddEntry}>
              Add Another Job Entry
            </Button>

            <Button
              type="submit"
              variant="contained"
              disabled={saving || !canSaveReport}
              startIcon={saving ? <CircularProgress size={18} color="inherit" /> : <SaveIcon />}
              sx={{ bgcolor: '#30368a', '&:hover': { bgcolor: '#23286b' }, px: 4 }}
            >
              {saving ? 'Saving...' : isEditing ? 'Update Daily Report' : 'Submit Daily Report'}
            </Button>
          </Box>
        </form>
      </Container>
    </Box>
  );
}

export default TechnicianDailyReportForm;
