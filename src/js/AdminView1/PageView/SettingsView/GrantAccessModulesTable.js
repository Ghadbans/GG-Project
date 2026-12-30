import React, { useState } from 'react';
import {
  Box,
  Checkbox,
  Collapse,
  FormControlLabel,
  IconButton,
  Paper,
  Typography,
  Chip
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';

const HIDDEN_MODULES = new Set(['Admin', 'User', 'Role', 'Item-Category', 'Stock', 'Asset', 'Account']);
const ACCESS_KEYS = ['readM', 'createM', 'viewM', 'editM', 'deleteM'];

export const GRANT_ACCESS_SECTIONS = [
  {
    key: 'sales',
    title: 'SALES & CLIENTS',
    accent: '#1d4ed8',
    bg: '#eff6ff',
    modules: ['Customer', 'Estimate', 'Invoice', 'Payment', 'Delivery-Note', 'Point-Of-Sell', 'Marketing']
  },
  {
    key: 'inventory',
    title: 'INVENTORY & PRODUCTION',
    accent: '#047857',
    bg: '#ecfdf5',
    modules: ['Item', 'Item-Out', 'Item-Return', 'Item-Purchase', 'Supplier', 'Block-Factory', 'Block-Mixer']
  },
  {
    key: 'operations',
    title: 'OPERATIONS & FIELD',
    accent: '#b45309',
    bg: '#fffbeb',
    modules: [
      'Project',
      'Purchase-Order',
      'Purchase',
      'Maintenance',
      'Maintenance-Order',
      'Inspection-Report',
      'Technician-Daily-Report',
      'Fleet Management'
    ]
  },
  {
    key: 'finance',
    title: 'FINANCE & ACCOUNTING',
    accent: '#7e22ce',
    bg: '#faf5ff',
    modules: ['Expenses', 'Rate', 'Reports']
  },
  {
    key: 'hr',
    title: 'HR & WORKFORCE',
    accent: '#0f766e',
    bg: '#f0fdfa',
    modules: ['Employee', 'Pay-Roll']
  },
  {
    key: 'admin',
    title: 'ADMIN & SETTINGS',
    accent: '#30368a',
    bg: '#eef2ff',
    modules: ['Grant-Access', 'Backup', 'Layout-Print']
  }
];

function normalizeKey(name) {
  return String(name || '').trim().toLowerCase().replace(/[\s_-]+/g, '');
}

function getDisplayLabel(moduleName) {
  if (moduleName === 'Estimate') return 'Quotation';
  if (moduleName === 'Rate') return 'Finance';
  return moduleName;
}

/**
 * Rule 231: Grouped & collapsible Grant Access module matrix matching the main ERP sidebar,
 * with a per-section "Select All" toggle. Preserves all underlying `moduleName` keys and `access` flags.
 */
function GrantAccessModulesTable({ modules = [], onToggleAccess, onToggleSectionAll }) {
  const [collapsed, setCollapsed] = useState({});

  const toggleCollapse = (sectionKey) => {
    setCollapsed((prev) => ({ ...prev, [sectionKey]: !prev[sectionKey] }));
  };

  // Build index lookup from normalized moduleName -> original index in `modules`
  const indexByNorm = new Map();
  modules.forEach((m, idx) => {
    if (!m || HIDDEN_MODULES.has(m.moduleName)) return;
    const norm = normalizeKey(m.moduleName);
    if (!indexByNorm.has(norm)) {
      indexByNorm.set(norm, idx);
    }
  });

  const assignedIndices = new Set();
  const renderedSections = GRANT_ACCESS_SECTIONS.map((section) => {
    const rows = [];
    section.modules.forEach((modName) => {
      const idx = indexByNorm.get(normalizeKey(modName));
      if (idx !== undefined) {
        assignedIndices.add(idx);
        rows.push({ row: modules[idx], originalIndex: idx });
      }
    });
    return { ...section, rows };
  });

  // Preserve any unexpected legacy module rows in an "OTHER MODULES" section so nothing is ever lost
  const leftoverRows = [];
  modules.forEach((m, idx) => {
    if (!m || HIDDEN_MODULES.has(m.moduleName)) return;
    if (!assignedIndices.has(idx)) {
      leftoverRows.push({ row: m, originalIndex: idx });
    }
  });
  if (leftoverRows.length > 0) {
    renderedSections.push({
      key: 'other',
      title: 'OTHER MODULES',
      accent: '#475569',
      bg: '#f8fafc',
      rows: leftoverRows
    });
  }

  let runningRowNumber = 0;

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      {renderedSections.map((section) => {
        if (section.rows.length === 0) return null;

        const sectionIndices = section.rows.map((r) => r.originalIndex);
        let checkedCount = 0;
        const totalBoxes = section.rows.length * ACCESS_KEYS.length;
        section.rows.forEach(({ row }) => {
          ACCESS_KEYS.forEach((k) => {
            if (row?.access?.[k]) checkedCount += 1;
          });
        });

        const allSelected = totalBoxes > 0 && checkedCount === totalBoxes;
        const someSelected = checkedCount > 0 && checkedCount < totalBoxes;
        const isCollapsed = Boolean(collapsed[section.key]);

        return (
          <Paper
            key={section.key}
            variant="outlined"
            sx={{
              overflow: 'hidden',
              borderRadius: 1.5,
              borderColor: '#cbd5e1'
            }}
          >
            {/* Section Header */}
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                px: 2,
                py: 1,
                backgroundColor: section.bg,
                borderBottom: isCollapsed ? 'none' : '1px solid #cbd5e1',
                borderLeft: `4px solid ${section.accent}`,
                flexWrap: 'wrap',
                gap: 1
              }}
            >
              <Box
                onClick={() => toggleCollapse(section.key)}
                sx={{ display: 'flex', alignItems: 'center', gap: 1, cursor: 'pointer', userSelect: 'none' }}
              >
                <IconButton size="small" sx={{ color: section.accent, p: 0.25 }}>
                  {isCollapsed ? <ExpandMoreIcon fontSize="small" /> : <ExpandLessIcon fontSize="small" />}
                </IconButton>
                <Typography
                  variant="subtitle2"
                  sx={{ fontWeight: 800, letterSpacing: '0.5px', color: section.accent }}
                >
                  {section.title}
                </Typography>
                <Chip
                  label={`${section.rows.length} modules`}
                  size="small"
                  sx={{
                    height: 20,
                    fontSize: '0.7rem',
                    fontWeight: 600,
                    bgcolor: 'rgba(255,255,255,0.8)',
                    color: '#334155'
                  }}
                />
              </Box>

              <FormControlLabel
                sx={{ m: 0 }}
                control={
                  <Checkbox
                    size="small"
                    checked={allSelected}
                    indeterminate={someSelected}
                    onChange={(e) => onToggleSectionAll(sectionIndices, e.target.checked)}
                    sx={{ color: section.accent, '&.Mui-checked, &.MuiCheckbox-indeterminate': { color: section.accent } }}
                  />
                }
                label={
                  <Typography variant="caption" sx={{ fontWeight: 700, color: '#1e293b' }}>
                    Select All
                  </Typography>
                }
              />
            </Box>

            {/* Section Rows */}
            <Collapse in={!isCollapsed} timeout="auto" unmountOnExit={false}>
              <table className="tableInfo10" style={{ width: '100%', margin: 0 }}>
                <tbody>
                  {section.rows.map(({ row, originalIndex }) => {
                    runningRowNumber += 1;
                    return (
                      <tr key={row.moduleName || row.id || originalIndex}>
                        <td style={{ width: '44px', textAlign: 'center', color: '#64748b' }}>{runningRowNumber}</td>
                        <td style={{ width: '280px', fontWeight: 600 }}>
                          {getDisplayLabel(row.moduleName)}
                        </td>
                        <td style={{ textAlign: 'center' }}>
                          <FormControlLabel
                            control={
                              <Checkbox
                                checked={Boolean(row.access?.readM)}
                                onChange={() => onToggleAccess(originalIndex, 'readM')}
                              />
                            }
                            label="read"
                          />
                        </td>
                        <td style={{ textAlign: 'center' }}>
                          <FormControlLabel
                            control={
                              <Checkbox
                                checked={Boolean(row.access?.createM)}
                                onChange={() => onToggleAccess(originalIndex, 'createM')}
                              />
                            }
                            label="Create"
                          />
                        </td>
                        <td style={{ textAlign: 'center' }}>
                          <FormControlLabel
                            control={
                              <Checkbox
                                checked={Boolean(row.access?.viewM)}
                                onChange={() => onToggleAccess(originalIndex, 'viewM')}
                              />
                            }
                            label="View"
                          />
                        </td>
                        <td style={{ textAlign: 'center' }}>
                          <FormControlLabel
                            control={
                              <Checkbox
                                checked={Boolean(row.access?.editM)}
                                onChange={() => onToggleAccess(originalIndex, 'editM')}
                              />
                            }
                            label="Edit"
                          />
                        </td>
                        <td style={{ textAlign: 'center' }}>
                          <FormControlLabel
                            control={
                              <Checkbox
                                checked={Boolean(row.access?.deleteM)}
                                onChange={() => onToggleAccess(originalIndex, 'deleteM')}
                              />
                            }
                            label="Delete"
                          />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </Collapse>
          </Paper>
        );
      })}
    </Box>
  );
}

export default GrantAccessModulesTable;
