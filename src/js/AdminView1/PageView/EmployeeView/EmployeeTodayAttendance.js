import React, { useEffect, useMemo, useState } from 'react';
import '../Chartview.css';
import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  Grid,
  IconButton,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Tooltip,
  Typography,
  Autocomplete,
} from '@mui/material';
import { DatePicker, DateTimeField, LocalizationProvider } from '@mui/x-date-pickers';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { DemoContainer } from '@mui/x-date-pickers/internals/demo';
import EditIcon from '@mui/icons-material/Edit';
import AddIcon from '@mui/icons-material/Add';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import WhatsAppIcon from '@mui/icons-material/WhatsApp';
import axios from 'axios';
import dayjs from 'dayjs';
import { toast } from 'react-toastify';
import { ENDPOINT_URL } from '../../../apiConfig';
import { isActiveEmployee } from '../../../utils/employeeStatusUtils';
import { PieChart, pieArcLabelClasses } from '@mui/x-charts/PieChart';

function computeDaysWN(obs) {
  const val = String(obs || '').trim().toUpperCase();
  if (val === 'P') return 1;
  if (val === 'H') return 0.5;
  return 0;
}

function getLubumbashiNowParts() {
  const shifted = new Date(Date.now() + 2 * 60 * 60 * 1000);
  const y = shifted.getUTCFullYear();
  const m = String(shifted.getUTCMonth() + 1).padStart(2, '0');
  const d = String(shifted.getUTCDate()).padStart(2, '0');
  return {
    dateKey: `${y}-${m}-${d}`,
    hours: shifted.getUTCHours(),
    minutes: shifted.getUTCMinutes(),
  };
}

function isMissedCheckOut(row) {
  if (!row || row.timeOut) return false;
  const obs = String(row.observation || '').trim().toUpperCase();
  if (obs !== 'P' && obs !== 'H') return false;
  const rowDateKey = row.attendanceDate || (row.timeIn ? dayjs(row.timeIn).format('YYYY-MM-DD') : '');
  if (!rowDateKey) return false;
  const nowParts = getLubumbashiNowParts();
  if (rowDateKey < nowParts.dateKey) return true;
  if (rowDateKey === nowParts.dateKey && nowParts.hours >= 17) return true;
  return false;
}

function EmployeeTodayAttendance() {
  const [startDate, setStartDate] = useState(() => new Date());
  const [Attendance, setAttendance] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [planing, setPlaning] = useState([]);
  const [observation, setObservation] = useState('');
  const [searchText, setSearchText] = useState('');

  // Single-row Edit Dialog state
  const [editOpen, setEditOpen] = useState(false);
  const [editingRow, setEditingRow] = useState(null);
  const [editTimeIn, setEditTimeIn] = useState(null);
  const [editTimeOut, setEditTimeOut] = useState(null);
  const [editObservation, setEditObservation] = useState('P');
  const [editNote, setEditNote] = useState('');
  const [savingEdit, setSavingEdit] = useState(false);

  // Single-row Add Dialog state
  const [addOpen, setAddOpen] = useState(false);
  const [addEmployee, setAddEmployee] = useState(null);
  const [addTimeIn, setAddTimeIn] = useState(dayjs());
  const [addTimeOut, setAddTimeOut] = useState(null);
  const [addObservation, setAddObservation] = useState('P');
  const [addNote, setAddNote] = useState('');
  const [savingAdd, setSavingAdd] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [resEmp, resAtt, resPlan] = await Promise.all([
          axios.get(`${ENDPOINT_URL}/employee`),
          axios.get(`${ENDPOINT_URL}/employeeattendance`),
          axios.get(`${ENDPOINT_URL}/planing`),
        ]);
        const allEmps = Array.isArray(resEmp.data?.data) ? resEmp.data.data : [];
        const factoryIds = allEmps
          .filter((emp) => String(emp.department || '').toUpperCase() === 'FACTORY')
          .map((emp) => emp._id);

        const nonFactoryEmps = allEmps.filter(
          (emp) => isActiveEmployee(emp) && String(emp.department || '').toUpperCase() !== 'FACTORY'
        );
        const nonFactoryAttendance = (resAtt.data?.data || []).filter(
          (att) => !factoryIds.includes(att.id)
        );
        const nonFactoryPlaning = (resPlan.data?.data || []).filter(
          (plan) => !factoryIds.includes(plan.employeeID)
        );

        setEmployees(nonFactoryEmps);
        setAttendance(nonFactoryAttendance);
        setPlaning(nonFactoryPlaning);
      } catch (error) {
        console.error('Error fetching attendance data:', error);
      }
    };
    fetchData();
  }, []);

  const selectedISO = dayjs(startDate).format('YYYY-MM-DD');

  // Rule 211: Filter by timeIn date (or attendanceDate) ONLY — never drop rows where timeOut is null!
  const filterAttendance = useMemo(() => {
    return Attendance.filter((row) => {
      const rowISO = row.attendanceDate || (row.timeIn ? dayjs(row.timeIn).format('YYYY-MM-DD') : '');
      return rowISO === selectedISO;
    });
  }, [Attendance, selectedISO]);

  const filterPlaning = useMemo(() => {
    return planing.filter(
      (row) => dayjs(row.planingDate).format('YYYY-MM-DD') === selectedISO
    );
  }, [planing, selectedISO]);

  const todayP = filterAttendance.filter((row) => row.observation === 'P');
  const todayA = filterAttendance.filter((row) => row.observation === 'A');
  const todayS = filterAttendance.filter((row) => row.observation === 'S');
  const todayH = filterAttendance.filter((row) => row.observation === 'H');
  const todayST = filterAttendance.filter((row) => row.observation === 'Stopped');

  const data = [
    { id: 1, label: 'Present', Ob: 'P', value: todayP.length },
    { id: 2, label: 'Absent', Ob: 'A', value: todayA.length },
    { id: 3, label: 'Suspended', Ob: 'S', value: todayS.length },
    { id: 4, label: 'Half Day', Ob: 'H', value: todayH.length },
    { id: 5, label: 'Stopped', Ob: 'Stopped', value: todayST.length },
  ];

  const onClickAttendance = (e, b) => {
    const picked = data[b.dataIndex];
    if (!picked) return;
    setObservation((prev) => (prev === picked.Ob ? '' : picked.Ob));
  };

  const newArray = useMemo(() => {
    let list = observation !== '' ? filterAttendance.filter((row) => row.observation === observation) : filterAttendance;
    if (searchText.trim() !== '') {
      const q = searchText.trim().toLowerCase();
      list = list.filter(
        (row) =>
          (row.name ? String(row.name).toLowerCase().includes(q) : false) ||
          (row.note ? String(row.note).toLowerCase().includes(q) : false)
      );
    }
    return list;
  }, [filterAttendance, observation, searchText]);

  const availableEmployeesForAdd = useMemo(() => {
    const existingIds = new Set(filterAttendance.map((r) => String(r.id || '')));
    return employees.filter((e) => !existingIds.has(String(e._id)));
  }, [employees, filterAttendance]);

  const handleOpenEdit = (row) => {
    setEditingRow(row);
    setEditTimeIn(row.timeIn ? dayjs(row.timeIn) : dayjs(startDate));
    setEditTimeOut(row.timeOut ? dayjs(row.timeOut) : null);
    setEditObservation(row.observation || 'P');
    setEditNote(row.note || '');
    setEditOpen(true);
  };

  const handleSaveEdit = async () => {
    if (!editingRow?._id) return;
    setSavingEdit(true);
    try {
      const payload = {
        timeIn: editTimeIn && dayjs(editTimeIn).isValid() ? dayjs(editTimeIn).toDate() : editingRow.timeIn,
        timeOut: editTimeOut && dayjs(editTimeOut).isValid() ? dayjs(editTimeOut).toDate() : null,
        observation: editObservation,
        daysWN: computeDaysWN(editObservation),
        note: editNote,
      };
      const res = await axios.put(`${ENDPOINT_URL}/update-employeeattendance/${editingRow._id}`, payload);
      const updatedDoc = res?.data?.data || { ...editingRow, ...payload };
      setAttendance((prev) => prev.map((item) => (item._id === editingRow._id ? updatedDoc : item)));
      toast.success(`Updated attendance for ${editingRow.name}.`);
      setEditOpen(false);
      setEditingRow(null);
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to update attendance record.');
    } finally {
      setSavingEdit(false);
    }
  };

  const handleOpenAdd = () => {
    const baseDay = dayjs(startDate);
    setAddEmployee(null);
    setAddTimeIn(baseDay.hour(8).minute(0).second(0));
    setAddTimeOut(null);
    setAddObservation('P');
    setAddNote('');
    setAddOpen(true);
  };

  const handleSaveAdd = async () => {
    if (!addEmployee?._id) {
      toast.error('Please select an active employee.');
      return;
    }
    setSavingAdd(true);
    try {
      const selectedBranch = localStorage.getItem('selectedBranch');
      const branchId = selectedBranch && selectedBranch !== 'ALL' ? selectedBranch : (addEmployee.branchId || 'HQ');
      const payload = {
        id: addEmployee._id,
        name: addEmployee.employeeName,
        timeIn: addTimeIn && dayjs(addTimeIn).isValid() ? dayjs(addTimeIn).toDate() : new Date(startDate),
        timeOut: addTimeOut && dayjs(addTimeOut).isValid() ? dayjs(addTimeOut).toDate() : null,
        observation: addObservation,
        daysWN: computeDaysWN(addObservation),
        note: addNote,
        branchId,
        checkInMethod: 'HR_MANUAL',
      };
      const res = await axios.post(`${ENDPOINT_URL}/create-employeeattendance`, payload);
      const created = res?.data?.data;
      if (created) {
        setAttendance((prev) => [created, ...prev]);
      }
      toast.success(`Added attendance for ${addEmployee.employeeName}.`);
      setAddOpen(false);
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to add attendance record.');
    } finally {
      setSavingAdd(false);
    }
  };

  const renderSourceBadge = (row) => {
    const method = row.checkInMethod || 'HR_MANUAL';
    const geo = row.checkInGeo;
    const hasCoords = geo && Number.isFinite(Number(geo.lat)) && Number.isFinite(Number(geo.lng)) && geo.lat !== null && geo.lng !== null;
    const mapsUrl = hasCoords ? `https://www.google.com/maps?q=${geo.lat},${geo.lng}` : null;

    let label = 'HR Manual';
    let color = 'default';
    if (method === 'SELF_QR_GPS') {
      label = geo?.distanceMeters !== null && geo?.distanceMeters !== undefined ? `QR+GPS (${Math.round(geo.distanceMeters)}m)` : 'QR + GPS';
      color = 'success';
    } else if (method === 'SELF_REMOTE_FIELD') {
      label = 'Remote Field';
      color = 'secondary';
    }

    return (
      <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5 }}>
        <Chip label={label} size="small" color={color} variant={method === 'HR_MANUAL' ? 'outlined' : 'filled'} sx={{ fontSize: '0.7rem', fontWeight: 600 }} />
        {mapsUrl && (
          <Tooltip title={`View GPS Pin (${Number(geo.lat).toFixed(5)}, ${Number(geo.lng).toFixed(5)})`}>
            <IconButton size="small" component="a" href={mapsUrl} target="_blank" rel="noopener noreferrer" sx={{ p: 0.3, color: '#0284c7' }}>
              <LocationOnIcon sx={{ fontSize: 16 }} />
            </IconButton>
          </Tooltip>
        )}
      </Box>
    );
  };

  return (
    <div>
      <section style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap' }}>
          <LocalizationProvider dateAdapter={AdapterDayjs}>
            <DemoContainer components={['DatePicker']}>
              <DatePicker
                required
                name="startDate"
                label="Attendance Date"
                value={dayjs(startDate)}
                onChange={(date) => date && setStartDate(date)}
                format="DD/MM/YYYY"
              />
            </DemoContainer>
          </LocalizationProvider>
          <TextField
            size="small"
            label="Search Employee"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            sx={{ minWidth: 200, bgcolor: 'white' }}
          />
          {observation && (
            <Chip
              label={`Filter: ${observation}`}
              onDelete={() => setObservation('')}
              color="primary"
              size="small"
            />
          )}
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={handleOpenAdd}
            sx={{ bgcolor: '#30368a', '&:hover': { bgcolor: '#202a5a' }, textTransform: 'none', fontWeight: 700 }}
          >
            Add Employee Attendance
          </Button>
        </Box>
        <Card>
          <CardContent>
            <PieChart
              series={[
                {
                  arcLabel: (item) => `${item.label}(${item.value})`,
                  arcLabelMinAngle: 35,
                  highlightScope: { faded: 'global', highlighted: 'item' },
                  faded: { innerRadius: 30, additionalRadius: -30, color: 'gray' },
                  data,
                },
              ]}
              width={450}
              height={220}
              onItemClick={(e, b) => onClickAttendance(e, b)}
              sx={{
                [`& .${pieArcLabelClasses.root}`]: {
                  fill: 'white',
                  fontWeight: 'bold',
                },
              }}
            />
          </CardContent>
        </Card>
      </section>
      <br />
      <TableContainer component={Paper} sx={{ maxHeight: '540px' }}>
        <Table style={{ backgroundColor: 'white' }} aria-label="today attendance table" stickyHeader size="small">
          <TableHead>
            <TableRow>
              <TableCell sx={{ fontWeight: 700 }}>#</TableCell>
              <TableCell align="left" sx={{ fontWeight: 700 }}>Employee Name</TableCell>
              <TableCell align="center" sx={{ fontWeight: 700 }}>Time In</TableCell>
              <TableCell align="center" sx={{ fontWeight: 700 }}>Time Out</TableCell>
              <TableCell align="center" sx={{ fontWeight: 700 }}>Observation</TableCell>
              <TableCell align="center" sx={{ fontWeight: 700 }}>Source / GPS</TableCell>
              <TableCell align="center" sx={{ fontWeight: 700 }}>Assignment</TableCell>
              <TableCell align="left" sx={{ fontWeight: 700 }}>Note</TableCell>
              <TableCell align="center" sx={{ fontWeight: 700 }}>Edit</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {newArray?.map((row, i) => {
              const related = filterPlaning.length !== 0 ? filterPlaning.find((row1) => row1.employeeID === row.id) : null;
              const missedOut = isMissedCheckOut(row);
              const timeInFormatted = row.timeIn && dayjs(row.timeIn).isValid() ? dayjs(row.timeIn).format('HH:mm') : '—';
              const timeOutFormatted = row.timeOut && dayjs(row.timeOut).isValid() ? dayjs(row.timeOut).format('HH:mm') : null;

              return (
                <TableRow
                  key={row._id || `${row.id}-${i}`}
                  hover
                  sx={{ '&:last-child td, &:last-child th': { border: 0 } }}
                >
                  <TableCell component="th" scope="row">{i + 1}</TableCell>
                  <TableCell align="left" sx={{ fontWeight: 600 }}>{row.name}</TableCell>
                  <TableCell align="center">{timeInFormatted}</TableCell>
                  <TableCell align="center">
                    {timeOutFormatted ? (
                      timeOutFormatted
                    ) : missedOut ? (
                      <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5 }}>
                        <Chip
                          icon={<WarningAmberIcon sx={{ fontSize: 15 }} />}
                          label="MISSED CHECK-OUT"
                          size="small"
                          sx={{ bgcolor: '#fff7ed', color: '#c2410c', border: '1px solid #fb923c', fontWeight: 700, fontSize: '0.68rem' }}
                        />
                        {row.checkOutReminderSentAt && (
                          <Tooltip title={`Zayn WhatsApp reminder sent at ${dayjs(row.checkOutReminderSentAt).format('HH:mm')}`}>
                            <WhatsAppIcon sx={{ fontSize: 15, color: '#16a34a' }} />
                          </Tooltip>
                        )}
                      </Box>
                    ) : (
                      <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5 }}>
                        <Chip
                          label={row.observation === 'P' || row.observation === 'H' ? 'Working...' : '—'}
                          size="small"
                          variant="outlined"
                          color={row.observation === 'P' || row.observation === 'H' ? 'info' : 'default'}
                          sx={{ fontSize: '0.7rem', fontWeight: 600 }}
                        />
                        {row.checkOutReminderSentAt && (
                          <Tooltip title={`Zayn WhatsApp reminder sent at ${dayjs(row.checkOutReminderSentAt).format('HH:mm')}`}>
                            <WhatsAppIcon sx={{ fontSize: 15, color: '#16a34a' }} />
                          </Tooltip>
                        )}
                      </Box>
                    )}
                  </TableCell>
                  <TableCell align="center">
                    <Chip
                      label={row.observation || '—'}
                      size="small"
                      color={row.observation === 'P' ? 'success' : row.observation === 'H' ? 'info' : row.observation === 'A' ? 'error' : 'default'}
                      sx={{ fontWeight: 700, minWidth: 36 }}
                    />
                  </TableCell>
                  <TableCell align="center">{renderSourceBadge(row)}</TableCell>
                  <TableCell align="center">
                    {related ? <span style={{ color: 'green', fontWeight: 600 }}>Assigned</span> : <span style={{ color: '#dc2626' }}>UnAssigned</span>}
                  </TableCell>
                  <TableCell align="left">{row.note || ''}</TableCell>
                  <TableCell align="center">
                    <Tooltip title="Edit this employee's attendance">
                      <IconButton size="small" color="primary" onClick={() => handleOpenEdit(row)}>
                        <EditIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  </TableCell>
                </TableRow>
              );
            })}
            {newArray.length === 0 && (
              <TableRow>
                <TableCell colSpan={9} align="center" sx={{ py: 4, color: '#64748b' }}>
                  No attendance records for {dayjs(startDate).format('DD/MM/YYYY')}. Click &ldquo;Add Employee Attendance&rdquo; to record an employee.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Single-Row Edit Attendance Dialog */}
      <Dialog disableEnforceFocus disableRestoreFocus open={editOpen} onClose={() => setEditOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ bgcolor: '#30368a', color: 'white', fontWeight: 700 }}>
          Edit Attendance — {editingRow?.name || ''}
        </DialogTitle>
        <DialogContent sx={{ pt: 2.5 }}>
          <Grid container spacing={2} sx={{ mt: 0.5 }}>
            <Grid item xs={12} sm={6}>
              <LocalizationProvider dateAdapter={AdapterDayjs}>
                <DateTimeField
                  fullWidth
                  label="Time In"
                  format="DD/MM/YYYY HH:mm"
                  value={editTimeIn}
                  onChange={(val) => setEditTimeIn(val)}
                />
              </LocalizationProvider>
            </Grid>
            <Grid item xs={12} sm={6}>
              <LocalizationProvider dateAdapter={AdapterDayjs}>
                <DateTimeField
                  fullWidth
                  label="Time Out (Optional)"
                  format="DD/MM/YYYY HH:mm"
                  value={editTimeOut}
                  onChange={(val) => setEditTimeOut(val)}
                />
              </LocalizationProvider>
              {editTimeOut && (
                <Button size="small" color="warning" onClick={() => setEditTimeOut(null)} sx={{ mt: 0.5, textTransform: 'none' }}>
                  Clear Time Out
                </Button>
              )}
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth size="small">
                <InputLabel>Observation</InputLabel>
                <Select value={editObservation} label="Observation" onChange={(e) => setEditObservation(e.target.value)}>
                  <MenuItem value="P">Present (P) — 1.0 day</MenuItem>
                  <MenuItem value="H">Half Day (H) — 0.5 day</MenuItem>
                  <MenuItem value="A">Absent (A) — 0 days</MenuItem>
                  <MenuItem value="S">Suspended (S) — 0 days</MenuItem>
                  <MenuItem value="PH">Public Holiday (PH) — 0 days</MenuItem>
                  <MenuItem value="Stopped">Stopped — 0 days</MenuItem>
                  <MenuItem value="#"># — 0 days</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6} sx={{ display: 'flex', alignItems: 'center' }}>
              <Chip label={`Payroll Credit: ${computeDaysWN(editObservation)} day(s)`} color="primary" variant="outlined" sx={{ fontWeight: 700 }} />
            </Grid>
            <Grid item xs={12}>
              <TextField fullWidth size="small" label="HR Note" multiline rows={2} value={editNote} onChange={(e) => setEditNote(e.target.value)} />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={() => setEditOpen(false)} sx={{ textTransform: 'none' }}>Cancel</Button>
          <Button variant="contained" onClick={handleSaveEdit} disabled={savingEdit} sx={{ bgcolor: '#30368a', textTransform: 'none', fontWeight: 700 }}>
            {savingEdit ? 'Saving...' : 'Save Changes'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Single-Row Add Employee Attendance Dialog */}
      <Dialog disableEnforceFocus disableRestoreFocus open={addOpen} onClose={() => setAddOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ bgcolor: '#30368a', color: 'white', fontWeight: 700 }}>
          Add Single Employee Attendance ({dayjs(startDate).format('DD/MM/YYYY')})
        </DialogTitle>
        <DialogContent sx={{ pt: 2.5 }}>
          <Grid container spacing={2} sx={{ mt: 0.5 }}>
            <Grid item xs={12}>
              <Autocomplete
                options={availableEmployeesForAdd}
                getOptionLabel={(opt) => (opt?.employeeName ? `${opt.employeeName} (${opt.department || 'Staff'})` : '')}
                value={addEmployee}
                onChange={(e, val) => setAddEmployee(val)}
                renderInput={(params) => <TextField {...params} size="small" label="Select Active Employee" required />}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <LocalizationProvider dateAdapter={AdapterDayjs}>
                <DateTimeField
                  fullWidth
                  label="Time In"
                  format="DD/MM/YYYY HH:mm"
                  value={addTimeIn}
                  onChange={(val) => setAddTimeIn(val)}
                />
              </LocalizationProvider>
            </Grid>
            <Grid item xs={12} sm={6}>
              <LocalizationProvider dateAdapter={AdapterDayjs}>
                <DateTimeField
                  fullWidth
                  label="Time Out (Optional)"
                  format="DD/MM/YYYY HH:mm"
                  value={addTimeOut}
                  onChange={(val) => setAddTimeOut(val)}
                />
              </LocalizationProvider>
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth size="small">
                <InputLabel>Observation</InputLabel>
                <Select value={addObservation} label="Observation" onChange={(e) => setAddObservation(e.target.value)}>
                  <MenuItem value="P">Present (P) — 1.0 day</MenuItem>
                  <MenuItem value="H">Half Day (H) — 0.5 day</MenuItem>
                  <MenuItem value="A">Absent (A) — 0 days</MenuItem>
                  <MenuItem value="S">Suspended (S) — 0 days</MenuItem>
                  <MenuItem value="PH">Public Holiday (PH) — 0 days</MenuItem>
                  <MenuItem value="Stopped">Stopped — 0 days</MenuItem>
                  <MenuItem value="#"># — 0 days</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6} sx={{ display: 'flex', alignItems: 'center' }}>
              <Chip label={`Payroll Credit: ${computeDaysWN(addObservation)} day(s)`} color="primary" variant="outlined" sx={{ fontWeight: 700 }} />
            </Grid>
            <Grid item xs={12}>
              <TextField fullWidth size="small" label="Note" multiline rows={2} value={addNote} onChange={(e) => setAddNote(e.target.value)} />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={() => setAddOpen(false)} sx={{ textTransform: 'none' }}>Cancel</Button>
          <Button variant="contained" onClick={handleSaveAdd} disabled={savingAdd} sx={{ bgcolor: '#30368a', textTransform: 'none', fontWeight: 700 }}>
            {savingAdd ? 'Saving...' : 'Save Attendance'}
          </Button>
        </DialogActions>
      </Dialog>
    </div>
  );
}

export default EmployeeTodayAttendance;
