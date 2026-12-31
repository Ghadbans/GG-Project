import React, { useEffect, useState } from 'react';
import './view.css';
import SidebarDash from '../component/SidebarDash'
import SearchIcon from '@mui/icons-material/Search';
import NotificationsNoneIcon from '@mui/icons-material/NotificationsNone';
import './PageView/Chartview.css'
import VisibilityIcon from '@mui/icons-material/Visibility';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import {  NavLink, useNavigate } from 'react-router-dom';
import {  Table, Modal, IconButton, styled, TableBody, TableCell, TableHead, TableRow, Checkbox, TableContainer, Paper, Typography, Box, Autocomplete, TextField, Backdrop, Grid, Chip  } from '@mui/material';
import EngineeringIcon from '@mui/icons-material/Engineering';
import AssignProjectTechniciansDialog from './PageView/ProjectView/AssignProjectTechniciansDialog';
import Tooltip, { tooltipClasses } from '@mui/material/Tooltip';
import MuiAppBar from '@mui/material/AppBar';
import Toolbar from '@mui/material/Toolbar';
import CssBaseline from '@mui/material/CssBaseline';
import MuiDrawer from '@mui/material/Drawer';
import List from '@mui/material/List';
import Badge from '@mui/material/Badge';
import Divider from '@mui/material/Divider';
import Container from '@mui/material/Container';
import Link from '@mui/material/Link';
import MenuIcon from '@mui/icons-material/Menu';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import NotificationsIcon from '@mui/icons-material/Notifications';
import axios from 'axios';
import { cachedGet } from '../utils/apiCache';
import { renderStatusBadge } from '../utils/formatUtils';
import { ENDPOINT_URL } from '../apiConfig';
import { useModuleSearchState } from '../hooks/useModuleSearchState';
import { extractDataGridFilterParams } from '../utils/dataGridFilterUtils';
import { Add, Close, MailOutline, Person2Outlined, PersonOffRounded, Assignment as AssignmentIcon, HourglassEmpty as HourglassEmptyIcon, Autorenew as AutorenewIcon, Block as BlockIcon } from '@mui/icons-material';
import dayjs from 'dayjs';
import { useDispatch, useSelector } from "react-redux"
import { logOut, selectCurrentUser, setUser } from '../features/auth/authSlice';
import Loader from '../component/Loader';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import Logout from '../component/NetworkLogoutIcon';
import Image from '../img/no-data.png';
import { DataGrid, GridToolbar } from '@mui/x-data-grid';
import MessageAdminView from './MessageAdminView';
import NotificationVIewInfo from './NotificationVIewInfo';
import { isNativeMobile, useIsMobile } from '../utils/isMobile';
import MobileCardList from '../component/MobileCardList';
import { notifyWarning } from '../utils/nonBlockingDialog';


const DeleteTooltip = styled(({ className, ...props }) => (
  <Tooltip {...props} classes={{ popper: className }} />
))(({ theme }) => ({
  [`& .${tooltipClasses.tooltip}`]: {
    backgroundColor: 'red',
    color: 'white',
    boxShadow: theme.shadows[1],
    fontSize: 11,
  },
}));

const EditTooltip = styled(({ className, ...props }) => (
  <Tooltip {...props} classes={{ popper: className }} />
))(({ theme }) => ({
  [`& .${tooltipClasses.tooltip}`]: {
    backgroundColor: 'gray',
    color: 'white',
    boxShadow: theme.shadows[1],
    fontSize: 11,
  },
}));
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
const style = {
  position: 'absolute',
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  width: 400,
  bgcolor: 'background.paper',
  boxShadow: 24,
  pt: 2,
  px: 4,
  pb: 3,
};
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
function ProjectViewAdmin() {
  const navigate = useNavigate();
  const isMobile = useIsMobile();
  const dispatch = useDispatch();
  const user = useSelector(selectCurrentUser);
  useEffect(() => {
    const storesUserId = localStorage.getItem('user');
    const fetchUser = async () => {
      if (storesUserId) {
        try {
          const res = await axios.get(`${ENDPOINT_URL}/get-employeeuser/${storesUserId}`)
          const Name = res.data.data.employeeName;
          const Role = res.data.data.role;
          dispatch(setUser({ userName: Name, role: Role, id: res.data.data._id }));
        } catch (error) {
          console.error('Error fetching data:', error);
        }
      } else {
        navigate('/');
      }
    }
    fetchUser()
  }, [dispatch]);
  const [grantAccess, setGrantAccess] = useState([]);
  useEffect(() => {
    const fetchNumber = async () => {
      try {
        const res = await cachedGet(`${ENDPOINT_URL}/grantAccess`);
        res.data?.data?.filter((row) => row.userID === user.data.id)
          .map((row) => setGrantAccess(row.modules))
      } catch (error) {
        console.error('Error fetching data:', error);
      }
    }
    fetchNumber()
  }, [user])
  const ProjectInfoC = grantAccess.filter((row) => row.moduleName === "Project" && row.access.createM === true);
  const ProjectInfoV = grantAccess.filter((row) => row.moduleName === "Project" && row.access.viewM === true);
  const ProjectInfoU = grantAccess.filter((row) => row.moduleName === "Project" && row.access.editM === true);
  const ProjectInfoD = grantAccess.filter((row) => row.moduleName === "Project" && row.access.deleteM === true);

  const handleLogout = () => {
    localStorage.removeItem('user');
    dispatch(logOut());
    navigate('/')
  }
  const [project, setProject] = useState([]);
  const [hiddenRow, setHiddenRow] = useState([]);
  const [hidden, setHidden] = useState([]);
  const {
    searchTerm,
    setSearchTerm,
    filterField,
    setFilterField,
    filterOperator,
    setFilterOperator,
    filterValue,
    setFilterValue,
    statusFilter,
    setStatusFilter,
    page,
    setPage,
  } = useModuleSearchState('project');
  const [statusCounts, setStatusCounts] = useState({
    all: 0,
    pending: 0,
    ongoing: 0,
    stopped: 0,
    completed: 0
  });

  const limit = 100;
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState(searchTerm);
  const [totalPage, SetTotalPage] = useState(0);
  const [totalItemCount, setTotalItemCount] = useState(0);
  const [loadingData, setLoadingData] = useState(true);
  const [reason, setReason] = useState("");

  const fetchItems = async (page, searchTerm, filterField, filterValue, statusFilter) => {
    try {
      const statusParam = statusFilter && statusFilter !== 'ALL' ? `&status=${encodeURIComponent(statusFilter)}` : '';
      const res = await axios.get(`${ENDPOINT_URL}/project-Information?page=${page + 1}&limit=${limit}&search=${encodeURIComponent((searchTerm || '').trim())}&filterField=${encodeURIComponent((filterField || '').trim())}&filterValue=${encodeURIComponent((filterValue || '').trim())}${statusParam}`);
      const formatDate = res.data.itemI.map((item) => ({
        ...item,
        id: item._id,
      }));
      setProject(formatDate);
      SetTotalPage(res.data.totalPages);
      setTotalItemCount(res.data.totalItem || 0);
      if (res.data.statusCounts) {
        setStatusCounts(res.data.statusCounts);
      }
      setLoadingData(false);
    } catch (error) {
      console.error('Error fetching data:', error);
      setLoadingData(false);
    }
  };

  useEffect(() => {
    fetchItems(page, debouncedSearchTerm, filterField, filterValue, statusFilter);
  }, [page, debouncedSearchTerm, filterField, filterValue, filterOperator, statusFilter]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchTerm(searchTerm);
      setPage(0);
    }, 400);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  const handleStatusClick = (statusKey) => {
    if (statusFilter.toLowerCase() === statusKey.toLowerCase() && statusKey !== 'ALL') {
      setStatusFilter('ALL');
    } else {
      setStatusFilter(statusKey);
    }
    setPage(0);
  };

  const handleRefreshSearch = () => {
    fetchItems(page, searchTerm, filterField, filterValue, statusFilter);
  };

  const handlePageChange = (newPage) => {
    setPage(newPage);
  };
  const [loading, setLoading] = useState(false);
  const [loadingOpenModal, setLoadingOpenModal] = useState(false);
  const [ErrorOpenModal, setErrorOpenModal] = useState(false);

  const handleOpenOffline = () => {
    setLoadingOpenModal(true);
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
    }, 500)
  }
  const handleError = () => {
    setErrorOpenModal(true);
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
    }, 500)
  }
  const handleCreateNotificationOffline = async (ReferenceInfo, ReferenceInfoProject, ReferenceInfoName) => {
    const data = {
      idInfo: ReferenceInfo,
      person: user.data.userName + ' Created ',
      reason: ReferenceInfoProject + 'For' + ReferenceInfoName,
      dateNotification: new Date()
    }
    try {
      await axios.post(`${ENDPOINT_URL}/create-notification`, data)
    } catch (error) {
      console.log(error)
    }
  }
  /* const syncOff = async () => {
  } */
  
  useEffect(() => {
    const fetchDataHidden = async () => {
      try {
        const res = await axios.get(`${ENDPOINT_URL}/hidden`)
        setHiddenRow(res.data.data.map((row) => row.idRow))
        setHidden(res.data.data)
        localStorage.removeItem('Hidden')
      } catch (error) {
        console.error('Error fetching data:', error);
      }
    }
    fetchDataHidden()
  }, [])
  const [open, setOpen] = useState(false);
  const [DeleteId, setDeleteId] = useState(null);
  const [assignProjectTarget, setAssignProjectTarget] = useState(null);
  const [modalOpenLoading, setModalOpenLoading] = useState(false);
  const [selectedRows, setSelectedRows] = useState([]);
  const [openDeleteMultiple, setOpenDeleteMultiple] = useState(false);
  const [openReasonDelete, setOpenReasonDelete] = useState(false);

  const handleOpenReasonDelete = (e) => {
    e.preventDefault()
    setOpenReasonDelete(true);
  };
  const handleCloseReasonDelete = () => {
    setOpenReasonDelete(false);
  };
  const handleOpenMultiple = () => {
    setOpenDeleteMultiple(true);
  };
  const handleCloseMultiple = () => {
    setOpenDeleteMultiple(false);
  };

  const [sideBar, setSideBar] = useState(true);
  const toggleDrawer = () => {
    setSideBar(!sideBar);
  };

  const handleHideRow = async (id) => {
    if (user.data.role === 'CEO') {
      try {
        if (hiddenRow.includes(id)) {
          setHiddenRow(hiddenRow.filter((row) => row !== id));
          const result = hidden.filter((row) => row.idRow === id)
            .map((row) => row._id);
          const hiddenId = result.toString();
          await axios.delete(`${ENDPOINT_URL}/delete-hidden/${hiddenId}`);
        } else {
          setHiddenRow([...hiddenRow, id]);
          await axios.post(`${ENDPOINT_URL}/create-hidden`, {
            idRow: id,
            hiddenByCEO: true
          });
        }
      } catch (error) {
        console.log(error);
      }
    }
  };

  const rowRenderer = (params) => {
    if (hiddenRow.includes(params.row._id)) {
      return null;
    }
    return <div>{params.row[params.field]}</div>;
  };

  const [filteredRows, setFilteredRows] = useState([]);
  useEffect(() => {
    const proj = project.filter(row => !hiddenRow.includes(row._id));
    setFilteredRows(proj);
  }, [project, hiddenRow]);

  const [filterModel, setFilterModel] = React.useState({
    items: [],
    quickFilterExcludeHiddenColumns: true,
    quickFilterValues: searchTerm ? searchTerm.split(/\s+/).filter(Boolean) : [],
  });
  const [columnVisibilityModel, setColumnVisibilityModel] = useState({});
  const handelHiddenColumn = (newHidden) => {
    setColumnVisibilityModel(newHidden);
    localStorage.setItem('HiddenColumnsProject', JSON.stringify(newHidden));
  };
    const handleFilter = (newModel) => {
    const { searchTerm: nextSearch, filterField: nextField, filterOperator: nextOp, filterValue: nextVal } = extractDataGridFilterParams(newModel);
    setSearchTerm(nextSearch);
    setFilterField(nextField);
    setFilterOperator(nextOp);
    setFilterValue(nextVal);
    setPage(0);
    setFilterModel(newModel);
  };
  useEffect(() => {
    const storedQuick = JSON.parse(localStorage.getItem('QuickFilterProjectTst'));
    if (storedQuick) {
      setFilterModel(storedQuick);
    }
    const storedColumns = JSON.parse(localStorage.getItem('HiddenColumnsProject'));
    if (storedColumns) {
      setColumnVisibilityModel(storedColumns);
    }
  }, []);
  const [openDeleteAll, setOpenDeleteAll] = useState(false);

  const handleOpenAll = () => {
    setOpenDeleteAll(true);
  };
  const handleCloseAll = () => {
    setOpenDeleteAll(false);
    setSelectedRows([])
  };
  const handleOpen = (id) => {
    setOpen(true);
    setDeleteId(id)
  };
  const handleOpenModal = () => {
    setModalOpenLoading(true);
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
    }, 500);
  };

  const handleClose = () => {
    setLoadingOpenModal(false);
    setOpen(false);
  };
  const handleCloseModal = () => {
    setOpen(false);
    setOpenDeleteMultiple(false);
    setOpenDeleteAll(false);
    setModalOpenLoading(false);
    setLoading(false);
    setSelectedRows([]);
    fetchItems(page, debouncedSearchTerm, filterField, filterValue, statusFilter);
  };
  const [ProjectDeleted, setProjectDeleted] = useState([])
  useEffect(() => {
    const fetchFunction = async () => {
      const deletePromises = selectedRows.map(async (idToDelete) => {
        return axios.get(`${ENDPOINT_URL}/get-projects/${idToDelete}`)
      })
      try {
        const res = await Promise.all(deletePromises);
        setProjectDeleted(res.map((row) => 'P-' + row.data.data.projectNumber))
      } catch (error) {
        console.log(error)
      }
    }
    if (selectedRows && selectedRows.length > 0) {
      fetchFunction()
    } else {
      setProjectDeleted([])
    }
  }, [selectedRows])
  const infoFromState = (selectedRows || []).map(id => {
    const found = (project || []).find(p => p._id === id || p.id === id);
    return found?.projectNumber ? `P-${found.projectNumber}` : '';
  }).filter(Boolean);
  const info = infoFromState.length > 0 ? infoFromState.join(', ') : (ProjectDeleted.length > 0 ? ProjectDeleted.join(', ') : (selectedRows.length > 0 ? `${selectedRows.length} project(s)` : ''));
  const handleCreateNotification = async () => {
    const data = {
      idInfo: '',
      person: user.data.userName + ' Deleted ' + (info || 'Project(s)'),
      reason,
      dateNotification: new Date()
    }
    try {
      await axios.post(`${ENDPOINT_URL}/create-notification`, data)
    } catch (error) {
      console.log(error)
    }
  }
  const handleDeleteMany = async (e) => {
    if (e && e.preventDefault) e.preventDefault()
    const deletePromises = selectedRows.map(async (idToDelete) => {
      return axios.delete(`${ENDPOINT_URL}/delete-projects/${idToDelete}`);
    })
    try {
      const res = await Promise.all(deletePromises);
      if (res) {
        handleCreateNotification();
        setOpenReasonDelete(false);
        setOpenDeleteAll(false);
        setOpenDeleteMultiple(false);
        setSelectedRows([]);
        setReason('');
        handleOpenModal();
      }
    } catch (error) {
      console.log('an error as occur ', error);
      notifyWarning("Error deleting projects. Please try again.");
    }
  };
  const handleDelete = async () => {
    setLoading(true);
    setModalOpenLoading(true);
    handleClose();
    try {
      const res = await axios.delete(`${ENDPOINT_URL}/delete-projects/${DeleteId}`);
      if (res) {
        handleOpenModal();
      }
    } catch (error) {
      console.log(error);
      setLoading(false);
      setModalOpenLoading(false);
    }
  }
  const columns = [
    { field: 'projectNumber', headerName: 'Project Number', minWidth: 80, flex: 0.8, valueFormatter: (params) => 'P-' + String(params?.value || '').padStart(6, '0') },
    { field: 'customer', headerName: 'Customer Name', minWidth: 150, flex: 1.5, valueGetter: (params) => params.row.customerName?.customerName || 'No Customer' },
    { field: 'projectName', headerName: 'Project Name', minWidth: 200, flex: 2 },
    { field: 'description', headerName: 'Description', minWidth: 150, flex: 1.5 },
    {
      field: 'status', headerName: 'Status', minWidth: 100, flex: 1, renderCell: (params) => (
        renderStatusBadge(params.row.status)
      )
    },
    {
      field: 'assignedTechnicians',
      headerName: 'Technicians',
      minWidth: 160,
      flex: 1.2,
      sortable: false,
      valueGetter: (params) =>
        Array.isArray(params.row.assignedTechnicians)
          ? params.row.assignedTechnicians.map((t) => t?.employeeName).filter(Boolean).join(', ')
          : '',
      renderCell: (params) => {
        const techs = Array.isArray(params.row.assignedTechnicians) ? params.row.assignedTechnicians : [];
        if (techs.length === 0) {
          return <span style={{ color: '#94a3b8', fontSize: '12px' }}>Unassigned</span>;
        }
        return (
          <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap', alignItems: 'center' }}>
            {techs.slice(0, 2).map((t, idx) => (
              <Chip
                key={t.employeeId || t.employeeName || idx}
                label={t.employeeName}
                size="small"
                sx={{ height: 20, fontSize: '11px', bgcolor: '#e0e7ff', color: '#1e3a8a', fontWeight: 600 }}
              />
            ))}
            {techs.length > 2 && (
              <Chip
                label={`+${techs.length - 2}`}
                size="small"
                sx={{ height: 20, fontSize: '11px', bgcolor: '#f1f5f9', color: '#334155', fontWeight: 700 }}
              />
            )}
          </Box>
        );
      }
    },
    {
      field: 'assignTech',
      headerName: 'Assign',
      sortable: false,
      width: 65,
      minWidth: 65,
      renderCell: (params) => {
        const techCount = Array.isArray(params.row.assignedTechnicians) ? params.row.assignedTechnicians.length : 0;
        return (
          <ViewTooltip title={techCount > 0 ? `Assign Technicians (${techCount})` : 'Assign Technicians'}>
            <span>
              <IconButton
                size="small"
                disabled={ProjectInfoU.length === 0 && user.data.role !== 'CEO' && user.data.userName !== 'GG'}
                onClick={() => setAssignProjectTarget(params.row)}
              >
                <Badge badgeContent={techCount > 0 ? techCount : null} color="primary">
                  <EngineeringIcon style={{ color: techCount > 0 ? '#1d4ed8' : '#64748b' }} />
                </Badge>
              </IconButton>
            </span>
          </ViewTooltip>
        );
      }
    },
    {
      field: 'view', headerName: 'View', width: 60, minWidth: 60, renderCell: (params) => (
        <ViewTooltip title="View">
          <span>
            <IconButton disabled={ProjectInfoV.length === 0}>
              <NavLink to={`/ProjectInfo/${params.row._id}`} className='LinkName'>
                <VisibilityIcon style={{ color: '#202a5a' }} />
              </NavLink>
            </IconButton>
          </span>
        </ViewTooltip>
      )
    },
    {
      field: 'edit', headerName: 'Edit', width: 60, minWidth: 60, renderCell: (params) => (
        <EditTooltip title="Edit" >
          <span>
            <IconButton disabled={ProjectInfoU.length === 0}>
              <NavLink to={`/ProjectUpdateView/${params.row._id}`} className='LinkName'>
                <EditIcon style={{ color: 'gray' }} />
              </NavLink>
            </IconButton>
          </span>
        </EditTooltip>
      )
    },
    {
      field: 'Delete', headerName: 'Delete', width: 60, minWidth: 60, renderCell: (params) => (
        <DeleteTooltip title="Delete">
          <span>                           <IconButton onClick={() => handleOpen(params.row._id)} disabled={ProjectInfoD.length === 0}>
            <DeleteIcon style={{ cursor: 'pointer', color: 'red' }} />
          </IconButton>
          </span>
        </DeleteTooltip>
      )
    }, {
      field: 'hide',
      headerName: 'Action',
      sortable: false,
      width: 60,
      minWidth: 60,
      renderCell: (params) => {
        if (user.data.role === 'CEO') {
          return (
            <div>
              {
                hiddenRow.includes(params.row._id) ?
                  (<ViewTooltip title="UnHide">
                    <span>
                      <IconButton onClick={() => handleHideRow(params.row._id)} >
                        <PersonOffRounded style={{ color: '#202a5a' }} />
                      </IconButton>
                    </span>
                  </ViewTooltip>)
                  : (
                    <ViewTooltip title="Hide">
                      <span>
                        <IconButton onClick={() => handleHideRow(params.row._id)} >
                          <Person2Outlined style={{ color: '#202a5a' }} />
                        </IconButton>
                      </span>
                    </ViewTooltip>
                  )

              }
            </div>
          )
        }
      }
    }
  ]
  if (isMobile) {
    return loadingData ? (
      <div style={{ position: 'relative', top: '120px', textAlign: 'center' }}>
        <Loader />
      </div>
    ) : (
      <Box sx={{ width: '100%', py: 1 }}>
        <MobileCardList
          type="projects"
          data={project}
          searchPlaceholder="Search projects by name, client, description..."
          searchValue={searchTerm}
          onSearchChange={setSearchTerm}
          page={page}
          totalCount={totalItemCount}
          onPageChange={setPage}
          loading={loadingData}
        />
      </Box>
    );
  }

  return (
    <div className='Homeemployee'>
      <Box sx={{ display: 'flex' }}>
        <CssBaseline />
        <AppBar position="absolute" open={sideBar} sx={{ backgroundColor: '#30368a' }}>
          <Toolbar
            sx={{
              pr: '24px', // keep right padding when drawer closed
            }}
          >
            <IconButton
              edge="start"
              color="inherit"
              aria-label="open drawer"
              onClick={toggleDrawer}
              sx={{
                marginRight: '36px',
                ...(sideBar && { display: 'none' }),
              }}
            >
              <MenuIcon />
            </IconButton>
            <Typography
              component="h1"
              variant="h6"
              color="inherit"
              noWrap
              sx={{ flexGrow: 1 }}
            >
              Project
            </Typography>
            <NotificationVIewInfo />
            <MessageAdminView name={user.data.userName} role={user.data.role} />
            <IconButton color="inherit" onClick={handleLogout}>
              <Logout style={{ color: 'white' }} />
            </IconButton>
          </Toolbar>
        </AppBar>
        <Drawer variant="permanent" open={sideBar} onMouseEnter={() => setSideBar(true)} onMouseLeave={() => setSideBar(false)}>
          <Toolbar
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'flex-end',
              px: [1],
            }}
          >
            <IconButton onClick={toggleDrawer}>
              <ChevronLeftIcon />
            </IconButton>
          </Toolbar>
          <Divider />
          <List sx={{ height: '700px' }}>
            <SidebarDash />
          </List>
        </Drawer>
        <Box
          component="main"
          sx={{
            backgroundColor: (theme) =>
              theme.palette.mode === 'light'
                ? theme.palette.grey[100]
                : theme.palette.grey[900],
            flexGrow: 1,
            width: '100%',
            height: '100vh',
            overflow: 'auto',
          }}
        >
          <Toolbar />
          <Container maxWidth="none" sx={{ mt: 0.5, px: { xs: 1, sm: 2 } }} >
            {/* Status Summary Filter Cards Grid */}
            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: {
                  xs: 'repeat(2, 1fr)',
                  sm: 'repeat(3, 1fr)',
                  md: 'repeat(5, 1fr)',
                },
                gap: 1,
                mb: 0.75,
                mt: 0.25,
              }}
            >
              {[
                { key: 'ALL', label: 'ALL PROJECTS', count: statusCounts.all, color: '#30368a', bgLight: '#eef2ff', icon: <AssignmentIcon sx={{ fontSize: 15, color: '#30368a' }} /> },
                { key: 'Pending', label: 'PENDING', count: statusCounts.pending, color: '#ed6c02', bgLight: '#fff3e0', icon: <HourglassEmptyIcon sx={{ fontSize: 15, color: '#ed6c02' }} /> },
                { key: 'On-going', label: 'ON-GOING', count: statusCounts.ongoing, color: '#1976d2', bgLight: '#e3f2fd', icon: <AutorenewIcon sx={{ fontSize: 15, color: '#1976d2' }} /> },
                { key: 'Stopped', label: 'STOPPED', count: statusCounts.stopped, color: '#d32f2f', bgLight: '#ffebee', icon: <BlockIcon sx={{ fontSize: 15, color: '#d32f2f' }} /> },
                { key: 'Completed', label: 'COMPLETED', count: statusCounts.completed, color: '#2e7d32', bgLight: '#e8f5e9', icon: <CheckCircleIcon sx={{ fontSize: 15, color: '#2e7d32' }} /> },
              ].map((card) => {
                const isSelected = statusFilter.toLowerCase() === card.key.toLowerCase();
                return (
                  <Box
                    key={card.key}
                    onClick={() => handleStatusClick(card.key)}
                    sx={{
                      backgroundColor: '#ffffff',
                      borderRadius: '8px',
                      p: '6px 10px',
                      cursor: 'pointer',
                      position: 'relative',
                      overflow: 'hidden',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      border: isSelected ? `2px solid ${card.color}` : '1px solid #e2e8f0',
                      boxShadow: isSelected
                        ? `0 4px 12px -2px ${card.color}33, 0 2px 4px -1px rgba(0, 0, 0, 0.06)`
                        : '0 1px 2px 0 rgba(0, 0, 0, 0.04)',
                      transform: isSelected ? 'translateY(-1px)' : 'none',
                      transition: 'all 0.15s ease-in-out',
                      '&:hover': {
                        boxShadow: `0 4px 10px -2px ${card.color}25, 0 2px 4px -1px rgba(0, 0, 0, 0.06)`,
                        transform: 'translateY(-1px)',
                        borderColor: card.color,
                      },
                    }}
                  >
                    {isSelected && (
                      <Box
                        sx={{
                          position: 'absolute',
                          top: 0,
                          left: 0,
                          right: 0,
                          height: '3px',
                          backgroundColor: card.color,
                        }}
                      />
                    )}
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 0.25 }}>
                      <Typography
                        sx={{
                          fontSize: '9.5px',
                          fontWeight: 700,
                          letterSpacing: '0.4px',
                          color: isSelected ? card.color : '#64748b',
                          textTransform: 'uppercase',
                        }}
                      >
                        {card.label}
                      </Typography>
                      <Box
                        sx={{
                          width: 22,
                          height: 22,
                          borderRadius: '50%',
                          backgroundColor: card.bgLight,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        {card.icon}
                      </Box>
                    </Box>
                    <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1 }}>
                      <Typography
                        sx={{
                          fontSize: '16px',
                          fontWeight: 800,
                          color: isSelected ? card.color : '#1e293b',
                          lineHeight: 1.1,
                        }}
                      >
                        {(card.count || 0).toLocaleString()}
                      </Typography>
                    </Box>
                  </Box>
                );
              })}
            </Box>
            {
              loadingData ? <div >
                <div style={{ position: 'relative', top: '120px' }}>
                  <Loader />
                </div>
              </div> : (
                <div>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 0.5, mt: 0.25 }}>
                    <Box>
                      {project.length > 0 && selectedRows.length > 1 && selectedRows.length < project.length && (
                        <button disabled={user.data.role !== 'CEO'} onClick={handleOpenAll} className='btnCustomer2'>Delete multiple</button>
                      )}
                      {project.length > 0 && selectedRows.length === project.length && (
                        <button onClick={handleOpenAll} disabled={user.data.role !== 'CEO'} className='btnCustomer2'>Delete all</button>
                      )}
                    </Box>
                    {!isNativeMobile() && (
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <ViewTooltip>
                          <span>
                            <IconButton disabled={ProjectInfoC.length === 0} size="small">
                              <NavLink to={'/ProjectFormView'} className='LinkName'>
                                <span className='btnCustomerAdding'>
                                  <Add sx={{ fontSize: 18 }} />
                                </span>
                              </NavLink>
                            </IconButton>
                          </span>
                        </ViewTooltip>
                        <button onClick={handleRefreshSearch} className='btnCustomer2' style={{ height: '32px', lineHeight: '32px', padding: '0 12px' }}>Refresh Search</button>
                      </Box>
                    )}
                  </Box>

                  <Box sx={{ height: isNativeMobile() ? 'auto' : 'calc(100vh - 200px)', minHeight: 380, width: '100%' }}>
                    {isNativeMobile() ? (
                      <MobileCardList
                        type="projects"
                        data={project}
                        searchPlaceholder="Search projects by name, client, description..."
                        searchValue={searchTerm}
                        onSearchChange={setSearchTerm}
                        page={page}
                        totalCount={totalItemCount}
                        onPageChange={setPage}
                        loading={loadingData}
                      />
                    ) : (
                      <>
                        {
                          user.data.role === 'CEO' ? (
                          <DataGrid
                          paginationMode="server"
                          filterMode="server"
                          rowCount={totalItemCount}
                          paginationModel={{ page: page, pageSize: limit }}
                          onPaginationModelChange={(newModel) => handlePageChange(newModel.page)}
                            rows={project}
                            columns={columns}
                            slots={{ toolbar: GridToolbar }}
                            onRowSelectionModelChange={(newSelection) => setSelectedRows(newSelection)}
                            slotProps={{
                              toolbar: {
                                showQuickFilter: true,
                          quickFilterProps: { debounceMs: 500 },
                                printOptions: {
                                  disableToolbarButton: true
                                },
                              },
                            }}
                            rowRenderer={rowRenderer}
                            checkboxSelection
                            disableDensitySelector
                            rowSelectionModel={selectedRows}
                            filterModel={filterModel}
                            onFilterModelChange={(newModel) => handleFilter(newModel)}
                            columnVisibilityModel={columnVisibilityModel}
                            onColumnVisibilityModelChange={handelHiddenColumn}
                            sx={{ width: '100%', backgroundColor: 'white', padding: '10px', '& .MuiDataGrid-footerContainer': { justifyContent: 'flex-start' }, '& .MuiTablePagination-root': { flex: 'none' }, '& .MuiTablePagination-spacer': { display: 'none' } }}
                          />
                        ) : (
                          <DataGrid
                          paginationMode="server"
                          filterMode="server"
                          rowCount={totalItemCount}
                          paginationModel={{ page: page, pageSize: limit }}
                          onPaginationModelChange={(newModel) => handlePageChange(newModel.page)}
                            rows={filteredRows}
                            columns={columns}
                            slots={{ toolbar: GridToolbar }}
                            onRowSelectionModelChange={(newSelection) => setSelectedRows(newSelection)}
                            slotProps={{
                              toolbar: {
                                showQuickFilter: true,
                          quickFilterProps: { debounceMs: 500 },
                                printOptions: {
                                  disableToolbarButton: true
                                },
                              },
                            }}
                            rowRenderer={rowRenderer}
                            checkboxSelection
                            disableDensitySelector
                            rowSelectionModel={selectedRows}
                            filterModel={filterModel}
                            onFilterModelChange={(newModel) => handleFilter(newModel)}
                            columnVisibilityModel={columnVisibilityModel}
                            onColumnVisibilityModelChange={handelHiddenColumn}
                            sx={{ width: '100%', backgroundColor: 'white', padding: '10px', '& .MuiDataGrid-footerContainer': { justifyContent: 'flex-start' }, '& .MuiTablePagination-root': { flex: 'none' }, '& .MuiTablePagination-spacer': { display: 'none' } }}
                          />
                        )
                      }
                      </>
                    )}
                    </Box>
                </div>)
            }</Container>
        </Box>
      </Box>
      <Modal disableEnforceFocus disableRestoreFocus
        open={open}
        onClose={handleClose}
        aria-labelledby="modal-modal-title"
        aria-describedby="modal-modal-description"
      >
        <Box sx={{ ...style, width: 500 }}>
          <div style={{ justifyContent: 'center', textAlign: 'center' }}>
            <h2>Do you want to Delete ?</h2>
            <div style={{ display: 'flex', gap: '60px', justifyContent: 'center' }}>
              <button className='btnCustomer2' onClick={handleDelete}>
                Delete
              </button>
              <button className='btnCustomer' onClick={handleClose}>
                Cancel
              </button>
            </div>
          </div>
        </Box>
      </Modal>
      <Modal disableEnforceFocus disableRestoreFocus
        open={openDeleteMultiple}
        onClose={handleCloseMultiple}
        aria-labelledby="modal-modal-title"
        aria-describedby="modal-modal-description"
      >
        <Box sx={{ ...style, width: 500 }}>
          <div style={{ justifyContent: 'center', textAlign: 'center' }}>
            <h2>Do you want to Delete ?</h2>
            <p><span className="txt2" style={{ color: 'red' }}>Note:</span> All selected rows will be deleted</p>
            <div style={{ display: 'flex', gap: '60px', justifyContent: 'center' }}>
              <button className='btnCustomer2' onClick={handleDeleteMany}>
                Delete
              </button>
              <button className='btnCustomer' onClick={handleCloseMultiple}>
                Cancel
              </button>
            </div>
          </div>
        </Box>
      </Modal>
      <Modal disableEnforceFocus disableRestoreFocus
        open={openDeleteAll}
        onClose={handleCloseAll}
        aria-labelledby="modal-modal-title"
        aria-describedby="modal-modal-description"
      >
        <Box sx={{ ...style, width: 500 }}>
          <div style={{ justifyContent: 'center', textAlign: 'center' }}>
            <h2>Do you want to Delete ?</h2>
            {
              selectedRows.length === 1 && (
                <p><span className="txt2" style={{ color: 'red' }}>Note:</span> Selected rows will be deleted</p>
              )
            }
            {
              selectedRows.length > 1 && selectedRows.length < project.length && (
                <p><span className="txt2" style={{ color: 'red' }}>Note:</span> All selected rows will be deleted</p>
              )
            }
            {
              selectedRows.length === project.length && (
                <p><span className="txt2" style={{ color: 'red' }}>Note:</span> All rows will be deleted</p>
              )
            }
            <div style={{ display: 'flex', gap: '60px', justifyContent: 'center' }}>
              <button className='btnCustomer2' onClick={handleOpenReasonDelete}>
                Delete
              </button>
              <button className='btnCustomer' onClick={handleCloseAll}>
                Cancel
              </button>
            </div>
          </div>
        </Box>
      </Modal>
      <Modal disableEnforceFocus disableRestoreFocus
        open={loadingOpenModal}
        onClose={handleCloseModal}
        closeAfterTransition
        BackdropComponent={Backdrop}
        BackdropProps={{
          timeout: 500,
        }}
        aria-labelledby="modal-modal-title"
        aria-describedby="modal-modal-description"
      >
        <Box sx={{ ...style, width: 500 }}
        >
          {loading ? (<Loader />
          ) : (
            <div style={{ justifyContent: 'center', textAlign: 'center' }}>
              <p><CheckCircleIcon style={{ color: 'green', height: '40px', width: '40px' }} /></p>
              <h2> Data Saved successfully</h2>
              <div style={{ display: 'flex', gap: '60px', justifyContent: 'center' }}>
                <button onClick={handleCloseModal} className='btnCustomer'>
                  Close
                </button>
              </div>
            </div>
          )}
        </Box>
      </Modal>
      <Modal disableEnforceFocus disableRestoreFocus
        open={modalOpenLoading}
        onClose={handleCloseModal}
        BackdropComponent={Backdrop}
        BackdropProps={{
          timeout: 500,
        }}
        aria-labelledby="modal-modal-title"
        aria-describedby="modal-modal-description"
      >
        <Box sx={{ ...style, width: 500 }}>
          <div>
            {loading ? (<Loader />
            )
              : (
                <div style={{ justifyContent: 'center', textAlign: 'center' }}>
                  <p><CheckCircleIcon style={{ color: 'green', height: '40px', width: '40px' }} /></p>
                  <h2> Data successfully deleted</h2>
                  <div style={{ display: 'flex', gap: '60px', justifyContent: 'center' }}>
                    <button onClick={handleCloseModal} className='btnCustomer'>
                      Close
                    </button>
                  </div>
                </div>
              )}
          </div>
        </Box>
      </Modal>
      <Modal disableEnforceFocus disableRestoreFocus
        open={openReasonDelete}
        onClose={handleCloseReasonDelete}
        aria-labelledby="modal-modal-title"
        aria-describedby="modal-modal-description"
      >
        <Box sx={{ ...style, width: 500 }}>
          <ViewTooltip title="Close" placement='left'>
            <IconButton onClick={handleCloseReasonDelete} style={{ position: 'relative', float: 'right' }}>
              <Close style={{ color: '#202a5a' }} />
            </IconButton>
          </ViewTooltip>
          <Typography id="modal-modal-title" variant="h6" component="h2">
            Why do you want to delete: {info || (selectedRows.length > 1 ? `${selectedRows.length} selected projects` : 'this project')}?
          </Typography>
          <form onSubmit={handleDeleteMany}>
            <Grid container style={{ alignItems: 'center', padding: '15px' }} spacing={2}>
              <Grid item xs={12}>
                <TextField
                  required
                  id='reason'
                  name='reason'
                  multiline
                  rows={4}
                  value={reason}
                  placeholder='Reason'
                  onChange={(e) => setReason(e.target.value)}
                  label='Reason'
                  sx={{ width: '100%', backgroundColor: 'white' }}
                />
              </Grid>
              <br />
              <Grid item xs={12}>
                <button type='submit' className='btnCustomer' style={{ width: '100%' }}>Save</button>
              </Grid>
            </Grid>
          </form>

        </Box>
      </Modal>
      <AssignProjectTechniciansDialog
        open={Boolean(assignProjectTarget)}
        project={assignProjectTarget}
        onClose={() => setAssignProjectTarget(null)}
        onSaved={(updatedProj) => {
          setProject((prev) =>
            prev.map((p) =>
              p._id === updatedProj._id
                ? { ...p, assignedTechnicians: updatedProj.assignedTechnicians || [] }
                : p
            )
          );
        }}
      />
    </div>
  )
}

export default ProjectViewAdmin
