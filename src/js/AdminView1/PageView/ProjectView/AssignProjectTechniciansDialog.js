import React, { useEffect, useMemo, useState } from 'react';
import {
  Autocomplete,
  Box,
  Button,
  Checkbox,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  TextField,
  Typography
} from '@mui/material';
import CheckBoxOutlineBlankIcon from '@mui/icons-material/CheckBoxOutlineBlank';
import CheckBoxIcon from '@mui/icons-material/CheckBox';
import EngineeringIcon from '@mui/icons-material/Engineering';
import axios from 'axios';
import { ENDPOINT_URL } from '../../../apiConfig';
import { cachedGet, invalidateCache } from '../../../utils/apiCache';

const icon = <CheckBoxOutlineBlankIcon fontSize="small" />;
const checkedIcon = <CheckBoxIcon fontSize="small" />;

/**
 * Rule 231: Reusable multi-select technician picker dialog for Projects.
 * Used by both the Projects DataGrid (`ProjectViewAdmin`) and Project Information Overview (`ProjectViewInformation`).
 */
function AssignProjectTechniciansDialog({ open, project, onClose, onSaved }) {
  const [employees, setEmployees] = useState([]);
  const [loadingEmployees, setLoadingEmployees] = useState(false);
  const [selected, setSelected] = useState([]);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!open) return;
    let active = true;
    const loadEmployees = async () => {
      setLoadingEmployees(true);
      setErrorMsg('');
      try {
        const res = await cachedGet(`${ENDPOINT_URL}/employee`);
        const list = Array.isArray(res?.data?.data) ? res.data.data : [];
        const employed = list
          .filter((e) => {
            if (!e || !e.employeeName) return false;
            const st = String(e.status || '').trim().toUpperCase();
            return !st || st === 'EMPLOYED';
          })
          .sort((a, b) => {
            const aTech = /tech|maint|eng/i.test(`${a.employeeRole || ''} ${a.department || ''}`) ? 0 : 1;
            const bTech = /tech|maint|eng/i.test(`${b.employeeRole || ''} ${b.department || ''}`) ? 0 : 1;
            if (aTech !== bTech) return aTech - bTech;
            return String(a.employeeName || '').localeCompare(String(b.employeeName || ''));
          })
          .map((e) => ({
            employeeId: String(e._id || e.employeeId || '').trim(),
            employeeName: String(e.employeeName || '').trim(),
            employeeRole: String(e.employeeRole || e.department || '').trim()
          }));
        if (active) setEmployees(employed);
      } catch (err) {
        console.error('Error loading employees for project assignment:', err);
        if (active) setErrorMsg('Could not load employees list.');
      } finally {
        if (active) setLoadingEmployees(false);
      }
    };
    loadEmployees();
    return () => {
      active = false;
    };
  }, [open]);

  // Pre-populate currently assigned technicians once employees & project are available
  useEffect(() => {
    if (!open || !project) {
      setSelected([]);
      return;
    }
    const existing = Array.isArray(project.assignedTechnicians) ? project.assignedTechnicians : [];
    const mapped = existing
      .filter((t) => t && (t.employeeId || t.employeeName))
      .map((t) => {
        const match = employees.find(
          (e) =>
            (t.employeeId && e.employeeId === String(t.employeeId).trim()) ||
            (t.employeeName && e.employeeName.toLowerCase() === String(t.employeeName).trim().toLowerCase())
        );
        return match || {
          employeeId: String(t.employeeId || '').trim(),
          employeeName: String(t.employeeName || '').trim(),
          employeeRole: ''
        };
      });
    setSelected(mapped);
  }, [open, project, employees]);

  const projectCode = useMemo(() => {
    if (!project) return '';
    return project.projectNumber != null
      ? `P-${String(project.projectNumber).padStart(6, '0')}`
      : '';
  }, [project]);

  const handleSave = async () => {
    if (!project?._id) return;
    setSaving(true);
    setErrorMsg('');
    try {
      const payload = selected.map((s) => ({
        employeeId: s.employeeId || '',
        employeeName: s.employeeName || ''
      }));
      const res = await axios.patch(
        `${ENDPOINT_URL}/projects/${project._id}/assign-technicians`,
        { assignedTechnicians: payload }
      );
      invalidateCache('/projects');
      if (onSaved) {
        onSaved(res?.data?.data || { ...project, assignedTechnicians: payload });
      }
      if (onClose) onClose();
    } catch (err) {
      console.error('Error saving assigned technicians:', err);
      setErrorMsg(err?.response?.data?.error || 'Failed to save technician assignments.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog disableEnforceFocus disableRestoreFocus open={Boolean(open)} onClose={saving ? undefined : onClose} maxWidth="sm" fullWidth>
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1, bgcolor: '#eef2ff', color: '#202a5a', fontWeight: 700 }}>
        <EngineeringIcon sx={{ color: '#30368a' }} />
        Assign Technicians {projectCode ? `— ${projectCode}` : ''}
      </DialogTitle>
      <DialogContent sx={{ pt: 2.5 }}>
        {project?.projectName && (
          <Typography variant="body2" sx={{ mb: 2, color: '#475569' }}>
            Project: <strong>{typeof project.projectName === 'object' ? (project.projectName.projectName || project.projectName.name || '') : project.projectName}</strong>
          </Typography>
        )}

        {loadingEmployees ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 3 }}>
            <CircularProgress size={28} />
          </Box>
        ) : (
          <Autocomplete
            multiple
            disableCloseOnSelect
            options={employees}
            value={selected}
            onChange={(event, newValue) => setSelected(newValue)}
            getOptionLabel={(option) => option?.employeeName || ''}
            isOptionEqualToValue={(option, value) =>
              (option.employeeId && value.employeeId && option.employeeId === value.employeeId) ||
              option.employeeName?.toLowerCase() === value.employeeName?.toLowerCase()
            }
            renderOption={(props, option, { selected: isSelected }) => (
              <li {...props} key={option.employeeId || option.employeeName}>
                <Checkbox
                  icon={icon}
                  checkedIcon={checkedIcon}
                  style={{ marginRight: 8 }}
                  checked={isSelected}
                />
                <Box>
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>
                    {option.employeeName}
                  </Typography>
                  {option.employeeRole && (
                    <Typography variant="caption" color="text.secondary">
                      {option.employeeRole}
                    </Typography>
                  )}
                </Box>
              </li>
            )}
            renderTags={(tagValue, getTagProps) =>
              tagValue.map((option, index) => (
                <Chip
                  {...getTagProps({ index })}
                  key={option.employeeId || option.employeeName || index}
                  label={option.employeeName}
                  size="small"
                  sx={{ bgcolor: '#e0e7ff', color: '#1e3a8a', fontWeight: 600 }}
                />
              ))
            }
            renderInput={(params) => (
              <TextField
                {...params}
                label="Select Technicians"
                placeholder="Search and select one or more technicians..."
                size="small"
              />
            )}
          />
        )}

        {errorMsg && (
          <Typography variant="caption" color="error" sx={{ display: 'block', mt: 1.5 }}>
            {errorMsg}
          </Typography>
        )}
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={onClose} disabled={saving} color="inherit">
          Cancel
        </Button>
        <Button
          onClick={handleSave}
          disabled={saving || loadingEmployees}
          variant="contained"
          sx={{ bgcolor: '#30368a', '&:hover': { bgcolor: '#202a5a' } }}
        >
          {saving ? 'Saving...' : `Save (${selected.length})`}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

export default AssignProjectTechniciansDialog;
