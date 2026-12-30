import React, { useEffect, useState, useCallback, useRef } from 'react';
import axios from 'axios';
import { ENDPOINT_URL } from '../../../apiConfig';
import {
  Grid,
  IconButton,
  TextField,
  Typography,
  styled,
  Box,
  Checkbox,
  Button,
  Tabs,
  Tab,
  CircularProgress,
} from '@mui/material';
import { useNavigate, Link } from 'react-router-dom';
import { Close } from '@mui/icons-material';
import Tooltip, { tooltipClasses } from '@mui/material/Tooltip';
import { useDispatch, useSelector } from 'react-redux';
import { selectCurrentUser, setUser } from '../../../features/auth/authSlice';

const PAGE_SIZE = 40;

const ViewTooltip = styled(({ className, ...props }) => (
  <Tooltip {...props} classes={{ popper: className }} />
))(({ theme }) => ({
  [`& .${tooltipClasses.tooltip}`]: {
    backgroundColor: '#202a5a',
    color: 'white',
    boxShadow: theme.shadows[1],
    fontSize: 11,
  },
}));

function formatInvoiceTabLabel(row) {
  const cust =
    typeof row?.customerName === 'string'
      ? row.customerName
      : row?.customerName?.customerName ||
        row?.customerName?.Customer ||
        row?.customerName?.companyName ||
        row?.customerName?.name ||
        'Unknown';
  const invName =
    row?.invoiceName ||
    (row?.invoiceNumber !== undefined && row?.invoiceNumber !== null
      ? `INV-${String(row.invoiceNumber).padStart(6, '0')}`
      : '');
  const subj = row?.invoiceSubject || '';
  return [cust, invName, subj].filter(Boolean).join(' | ');
}

function mergeUniqueById(existing, incoming) {
  const seen = new Set(existing.map((r) => String(r._id)));
  const merged = existing.slice();
  for (const item of incoming) {
    if (!item || !item._id) continue;
    const key = String(item._id);
    if (!seen.has(key)) {
      seen.add(key);
      merged.push(item);
    }
  }
  return merged;
}

function InvoiceInformation({ onId }) {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const user = useSelector(selectCurrentUser);

  useEffect(() => {
    const storesUserId = localStorage.getItem('user');
    const fetchUser = async () => {
      if (storesUserId) {
        try {
          const res = await axios.get(`${ENDPOINT_URL}/get-employeeuser/${storesUserId}`);
          const Name = res.data.data.employeeName;
          const Role = res.data.data.role;
          dispatch(setUser({ userName: Name, role: Role }));
        } catch (error) {
          console.error('Error fetching data:', error);
        }
      } else {
        navigate('/');
      }
    };
    fetchUser();
  }, [dispatch, navigate]);

  // Rule 237: Paginated fast-loading sidebar (latest 40 invoices first, sorted newest first)
  const [invoices, setInvoices] = useState([]);
  const [page, setPage] = useState(1);
  const [totalInvoices, setTotalInvoices] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [loadingInitial, setLoadingInitial] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);

  const [hidden, setHidden] = useState([]);
  const [show, setShow] = useState(1);

  // Server-side debounced search state
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [searchPage, setSearchPage] = useState(1);
  const [searchTotal, setSearchTotal] = useState(0);
  const [searchHasMore, setSearchHasMore] = useState(false);
  const [searchLoading, setSearchLoading] = useState(false);
  const searchTimerRef = useRef(null);

  const fetchInvoicePage = useCallback(async (targetPage = 1, append = false) => {
    try {
      if (append) setLoadingMore(true);
      else setLoadingInitial(true);

      const res = await axios.get(`${ENDPOINT_URL}/invoice-Information`, {
        params: { page: targetPage, limit: PAGE_SIZE, sidebar: 'true' },
      });
      const rows = Array.isArray(res.data?.itemI) ? res.data.itemI : [];
      const total = Number(res.data?.totalItem) || rows.length;
      const totalPages = Number(res.data?.totalPages) || 1;

      setInvoices((prev) => (append ? mergeUniqueById(prev, rows) : rows));
      setPage(targetPage);
      setTotalInvoices(total);
      setHasMore(targetPage < totalPages);
    } catch (error) {
      console.error('Error fetching invoice sidebar:', error);
    } finally {
      setLoadingInitial(false);
      setLoadingMore(false);
    }
  }, []);

  useEffect(() => {
    fetchInvoicePage(1, false);
  }, [fetchInvoicePage]);

  useEffect(() => {
    const fetchHidden = async () => {
      try {
        const res = await axios.get(`${ENDPOINT_URL}/hidden`);
        setHidden(res.data?.data || []);
        localStorage.removeItem('Hidden');
      } catch (error) {
        console.error('Error fetching hidden:', error);
      }
    };
    fetchHidden();
  }, []);

  // Debounce search input (300ms)
  useEffect(() => {
    if (searchTimerRef.current) clearTimeout(searchTimerRef.current);
    searchTimerRef.current = setTimeout(() => {
      setDebouncedSearch(search.trim());
    }, 300);
    return () => {
      if (searchTimerRef.current) clearTimeout(searchTimerRef.current);
    };
  }, [search]);

  const fetchSearchPage = useCallback(async (query, targetPage = 1, append = false) => {
    if (!query) {
      setSearchResults([]);
      setSearchTotal(0);
      setSearchHasMore(false);
      return;
    }
    try {
      setSearchLoading(true);
      const res = await axios.get(`${ENDPOINT_URL}/invoice-Information`, {
        params: { page: targetPage, limit: PAGE_SIZE, sidebar: 'true', search: query },
      });
      const rows = Array.isArray(res.data?.itemI) ? res.data.itemI : [];
      const total = Number(res.data?.totalItem) || rows.length;
      const totalPages = Number(res.data?.totalPages) || 1;

      setSearchResults((prev) => (append ? mergeUniqueById(prev, rows) : rows));
      setSearchPage(targetPage);
      setSearchTotal(total);
      setSearchHasMore(targetPage < totalPages);
    } catch (error) {
      console.error('Error searching invoices:', error);
    } finally {
      setSearchLoading(false);
    }
  }, []);

  useEffect(() => {
    if (show === 2 && debouncedSearch) {
      fetchSearchPage(debouncedSearch, 1, false);
    }
  }, [show, debouncedSearch, fetchSearchPage]);

  const isCeo = user?.data?.role === 'CEO';
  const hiddenSet = new Set(hidden.map((h) => String(h.idRow)));
  const visibleMainList = isCeo ? invoices : invoices.filter((row) => !hiddenSet.has(String(row._id)));
  const rawSearchList = debouncedSearch ? searchResults : invoices;
  const visibleSearchList = isCeo ? rawSearchList : rawSearchList.filter((row) => !hiddenSet.has(String(row._id)));

  const activeId = String(onId || '');
  const mainTabValue = visibleMainList.some((row) => String(row._id) === activeId) ? activeId : false;
  const searchTabValue = visibleSearchList.some((row) => String(row._id) === activeId) ? activeId : false;

  return (
    <div>
      {show === 1 ? (
        <div className='itemInfoContainer'>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', padding: '5px', alignItems: 'center' }}>
              <Checkbox />
              <Typography variant='h6'>All Invoice</Typography>
            </div>
            <div style={{ padding: '20px' }}>
              <p className='btnCustomer1' onClick={() => setShow(2)} style={{ cursor: 'pointer' }}>
                Filter
              </p>
            </div>
          </div>

          <div style={{ height: 'calc(100vh - 170px)', overflow: 'hidden', overflowY: 'scroll', width: '100%' }}>
            {loadingInitial ? (
              <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', py: 5, gap: 1 }}>
                <CircularProgress size={26} />
                <Typography variant='caption' color='text.secondary'>
                  Loading latest invoices...
                </Typography>
              </Box>
            ) : (
              <>
                <Tabs
                  value={mainTabValue}
                  orientation='vertical'
                  sx={{
                    '& .MuiTabs-indicator': {
                      backgroundColor: 'white',
                      height: '0px',
                    },
                  }}
                >
                  {visibleMainList.map((row) => (
                    <Tab
                      key={row._id}
                      value={String(row._id)}
                      label={formatInvoiceTabLabel(row)}
                      component={Link}
                      to={`/InvoiceViewAdminAll/${row._id}`}
                      sx={{
                        alignItems: 'flex-start',
                        textAlign: 'left',
                        '&.Mui-selected': {
                          color: 'white',
                          backgroundColor: '#30368a',
                          borderRadius: '10px',
                        },
                      }}
                    />
                  ))}
                </Tabs>

                <Box sx={{ p: 1.5, textAlign: 'center' }}>
                  <Typography variant='caption' color='text.secondary' display='block' sx={{ mb: 0.75 }}>
                    Showing {visibleMainList.length} of {totalInvoices || visibleMainList.length}
                  </Typography>
                  {hasMore && (
                    <Button
                      size='small'
                      variant='outlined'
                      fullWidth
                      disabled={loadingMore}
                      onClick={() => fetchInvoicePage(page + 1, true)}
                      sx={{ textTransform: 'none', borderColor: '#30368a', color: '#30368a' }}
                    >
                      {loadingMore ? <CircularProgress size={16} /> : `Load More (${PAGE_SIZE})`}
                    </Button>
                  )}
                </Box>
              </>
            )}
          </div>
        </div>
      ) : (
        <div className='itemInfoContainer'>
          <Grid container style={{ alignItems: 'center', padding: '10px' }} spacing={2}>
            <Grid item xs={10}>
              <TextField
                label='Search invoices...'
                id='search'
                value={search}
                variant='standard'
                onChange={(e) => setSearch(e.target.value)}
                fullWidth
              />
            </Grid>
            <Grid item xs={2}>
              <ViewTooltip title='Close' placement='bottom'>
                <IconButton
                  onClick={() => {
                    setShow(1);
                    setSearch('');
                    setDebouncedSearch('');
                  }}
                  style={{ position: 'relative', float: 'right' }}
                >
                  <Close style={{ color: '#30368a' }} />
                </IconButton>
              </ViewTooltip>
            </Grid>
          </Grid>

          <div style={{ height: 'calc(100vh - 125px)', overflow: 'hidden', overflowY: 'scroll', width: '100%' }}>
            {searchLoading && visibleSearchList.length === 0 ? (
              <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
                <CircularProgress size={24} />
              </Box>
            ) : (
              <>
                <Tabs
                  value={searchTabValue}
                  orientation='vertical'
                  sx={{
                    '& .MuiTabs-indicator': {
                      backgroundColor: '#30368a',
                    },
                  }}
                >
                  {visibleSearchList.map((row) => (
                    <Tab
                      key={row._id}
                      value={String(row._id)}
                      label={formatInvoiceTabLabel(row)}
                      component={Link}
                      to={`/InvoiceViewAdminAll/${row._id}`}
                      sx={{
                        alignItems: 'flex-start',
                        textAlign: 'left',
                        '&.Mui-selected': {
                          color: '#30368a',
                        },
                      }}
                    />
                  ))}
                </Tabs>

                {debouncedSearch && searchHasMore && (
                  <Box sx={{ p: 1.5, textAlign: 'center' }}>
                    <Typography variant='caption' color='text.secondary' display='block' sx={{ mb: 0.75 }}>
                      Showing {visibleSearchList.length} of {searchTotal}
                    </Typography>
                    <Button
                      size='small'
                      variant='outlined'
                      fullWidth
                      disabled={searchLoading}
                      onClick={() => fetchSearchPage(debouncedSearch, searchPage + 1, true)}
                      sx={{ textTransform: 'none', borderColor: '#30368a', color: '#30368a' }}
                    >
                      {searchLoading ? <CircularProgress size={16} /> : `Load More (${PAGE_SIZE})`}
                    </Button>
                  </Box>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default InvoiceInformation;
