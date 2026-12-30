import React, { useEffect, useState, useMemo } from 'react';
import { TextField, IconButton, Tabs, Tab, Checkbox, Typography, Grid, CircularProgress, Box } from '@mui/material';
import { Close } from '@mui/icons-material';
import { Link } from 'react-router-dom';
import Tooltip, { tooltipClasses } from '@mui/material/Tooltip';
import { styled } from '@mui/material/styles';
import axios from 'axios';
import { ENDPOINT_URL } from '../../../apiConfig';
import { useSelector } from 'react-redux';
import { selectCurrentUser } from '../../../features/auth/authSlice';

const ViewTooltip = styled(({ className, ...props }) => (
    <Tooltip {...props} classes={{ popper: className }} />
))(({ theme }) => ({
    [`& .${tooltipClasses.tooltip}`]: {
        backgroundColor: '#30368a',
        color: 'white',
        boxShadow: theme.shadows[1],
        fontSize: 11,
    },
}));

function sortProjectsNewestFirst(list = []) {
    return list.slice().sort((a, b) => {
        const numDiff = (Number(b?.projectNumber) || 0) - (Number(a?.projectNumber) || 0);
        if (numDiff !== 0) return numDiff;
        const tA = a?.createdAt ? new Date(a.createdAt).getTime() : 0;
        const tB = b?.createdAt ? new Date(b.createdAt).getTime() : 0;
        if (tB !== tA) return tB - tA;
        return String(b?._id || '').localeCompare(String(a?._id || ''));
    });
}

function getCustomerLabel(row) {
    if (!row?.customerName) return 'Unknown';
    if (typeof row.customerName === 'string') return row.customerName;
    return row.customerName.customerName || row.customerName.Customer || row.customerName.companyName || row.customerName.name || 'Unknown';
}

function getProjectLabel(row) {
    const cust = getCustomerLabel(row);
    const pNum = 'P-' + String(row?.projectNumber ?? '').padStart(6, '0');
    const pName = typeof row?.projectName === 'object' && row?.projectName !== null
        ? (row.projectName.projectName || row.projectName.name || '')
        : String(row?.projectName || '');
    return pName ? `${cust} | ${pNum} | ${pName}` : `${cust} | ${pNum}`;
}

function ProjectNameInfo({ onId }) {
    const user = useSelector(selectCurrentUser);
    const [project, setProject] = useState([]);
    const [hidden, setHidden] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [show2, setShow2] = useState(1);

    useEffect(() => {
        let active = true;
        const fetchData = async () => {
            try {
                setLoading(true);
                const [resProjects, resHidden] = await Promise.all([
                    axios.get(`${ENDPOINT_URL}/projects`),
                    axios.get(`${ENDPOINT_URL}/hidden`)
                ]);
                if (!active) return;
                // Rule 237: Sort strictly newest first (projectNumber / createdAt / _id descending)
                setProject(sortProjectsNewestFirst(resProjects.data?.data || []));
                setHidden(resHidden.data?.data || []);
            } catch (error) {
                console.error('Error fetching projects:', error);
            } finally {
                if (active) setLoading(false);
            }
        };
        fetchData();
        return () => { active = false; };
    }, []);

    const filteredRows = useMemo(
        () => project.filter((row) => !hidden.some((row2) => String(row2.idRow) === String(row._id))),
        [project, hidden]
    );

    const handleSearch = (e) => {
        setSearch(e.target.value);
    };

    const matchProjectSearch = (row, term) => {
        if (!term) return true;
        const lower = term.toLowerCase().trim();
        const pNum = row.projectNumber !== undefined && row.projectNumber !== null ? String(row.projectNumber) : '';
        const pFormatted = pNum ? ('p-' + pNum.padStart(6, '0')).toLowerCase() : '';
        const cust = getCustomerLabel(row);
        const custEmail = row.customerName?.customerEmail || '';
        const custPhone = row.customerName?.customerPhone || row.customerName?.phone || '';
        const desc = row.description || row.projectDescription || '';
        const pName = typeof row.projectName === 'object' && row.projectName !== null
            ? (row.projectName.projectName || row.projectName.name || '')
            : String(row.projectName || '');
        const status = row.status || '';
        const note = row.note || row.notes || '';
        const ref = row.ReferenceName || row.ReferenceName2 || '';
        return pName.toLowerCase().includes(lower) ||
            desc.toLowerCase().includes(lower) ||
            cust.toLowerCase().includes(lower) ||
            custEmail.toLowerCase().includes(lower) ||
            custPhone.toLowerCase().includes(lower) ||
            status.toLowerCase().includes(lower) ||
            note.toLowerCase().includes(lower) ||
            ref.toLowerCase().includes(lower) ||
            pNum.includes(lower) ||
            pFormatted.includes(lower);
    };

    const isCeo = user?.data?.role === 'CEO';
    const baseList = isCeo ? project : filteredRows;
    const searchedList = useMemo(
        () => (search.trim() !== '' ? baseList.filter((row) => matchProjectSearch(row, search)) : baseList),
        [baseList, search]
    );

    // Rule 237: Strict MongoDB _id matching for active tab (never index or projectNumber)
    const activeId = String(onId || '');
    const mainTabValue = baseList.some((row) => String(row._id) === activeId) ? activeId : false;
    const searchTabValue = searchedList.some((row) => String(row._id) === activeId) ? activeId : false;

    return (
        <div className='itemInfoContainer'>
            {show2 === 1 ? (
                <>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div style={{ display: 'flex', padding: '5px', alignItems: 'center' }}>
                            <Checkbox />
                            <Typography variant='h6'>All Projects</Typography>
                        </div>
                        <div style={{ padding: '20px' }}>
                            <p className='btnCustomer1' onClick={() => setShow2(2)} style={{ cursor: 'pointer' }}>Filter</p>
                        </div>
                    </div>
                    <div style={{ height: 'calc(100vh - 170px)', overflow: 'hidden', overflowY: 'scroll', width: '100%' }}>
                        {loading ? (
                            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', py: 4 }}>
                                <CircularProgress size={24} />
                            </Box>
                        ) : (
                            <Tabs
                                value={mainTabValue}
                                orientation="vertical"
                                sx={{
                                    '& .MuiTabs-indicator': {
                                        backgroundColor: 'white',
                                        height: '0px'
                                    }
                                }}
                            >
                                {baseList.map((row) => (
                                    <Tab
                                        key={row._id}
                                        value={String(row._id)}
                                        label={getProjectLabel(row)}
                                        component={Link}
                                        to={`/ProjectInfo/${row._id}`}
                                        sx={{
                                            alignItems: 'flex-start',
                                            textAlign: 'left',
                                            '&.Mui-selected': {
                                                color: 'white',
                                                backgroundColor: '#30368a',
                                                borderRadius: '10px'
                                            }
                                        }}
                                    />
                                ))}
                            </Tabs>
                        )}
                    </div>
                </>
            ) : (
                <>
                    <Grid container style={{ alignItems: 'center', padding: '10px' }} spacing={3}>
                        <Grid item xs={10}>
                            <TextField
                                label='Search'
                                id='search'
                                value={search}
                                variant="standard"
                                onChange={handleSearch}
                                fullWidth
                            />
                        </Grid>
                        <Grid item xs={2}>
                            <ViewTooltip title="Close" placement='bottom'>
                                <IconButton onClick={() => setShow2(1)} style={{ position: 'relative', float: 'right' }}>
                                    <Close style={{ color: '#30368a' }} />
                                </IconButton>
                            </ViewTooltip>
                        </Grid>
                    </Grid>
                    <div style={{ height: 'calc(100vh - 125px)', overflow: 'hidden', overflowY: 'scroll', width: '100%' }}>
                        <Tabs
                            value={searchTabValue}
                            orientation="vertical"
                            sx={{
                                '& .MuiTabs-indicator': {
                                    backgroundColor: '#30368a'
                                }
                            }}
                        >
                            {searchedList.map((row) => (
                                <Tab
                                    key={row._id}
                                    value={String(row._id)}
                                    label={getProjectLabel(row)}
                                    component={Link}
                                    to={`/ProjectInfo/${row._id}`}
                                    sx={{
                                        alignItems: 'flex-start',
                                        textAlign: 'left',
                                        '&.Mui-selected': {
                                            color: '#30368a'
                                        }
                                    }}
                                />
                            ))}
                        </Tabs>
                    </div>
                </>
            )}
        </div>
    );
}

export default ProjectNameInfo;
