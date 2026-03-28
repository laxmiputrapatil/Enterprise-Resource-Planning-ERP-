import React, { useCallback, useEffect, useRef, useState } from 'react';
import BlankCard from '../../../../shared/BlankCard';
import {
  CardContent,
  Box,
  Stack,
  Avatar,
  Button,
  Typography,
  Modal,
  MenuItem,
  TextField,
} from '@mui/material';
import Grid from '@mui/material/Grid2';
import CustomTextField from '../../../../forms/theme-elements/CustomTextField';
import { axiosInstance } from '../../../../../views/authentication/authForms/ApiInstance';
import CustomFormLabel from '../../../../forms/theme-elements/CustomFormLabel';
import CustomSelect from '../../../../forms/theme-elements/CustomSelect';
import toast from 'react-hot-toast';
import { Add, Delete, Edit } from '@mui/icons-material';
import { hitApi } from '../../../../../api/apiCall';
import NoData from 'src/assets/NoData.jpg';
import accessDenied from 'src/assets/access-denied.png';

const mId = 2;
const sId = 8;

const VisitorLogConfig = () => {
  const [authToken] = useState(localStorage.getItem('authToken'));
  const [token] = useState(localStorage.getItem('token'));
  const [configs, setConfigs] = useState([]);
  const [branches, setBranches] = useState([]);
  const [selectedBranch, setSelectedBranch] = useState('');
  const [name, setName] = useState('');
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState(null); // Track if editing
  const [deleteModal, setDeleteModal] = useState(false);
  const [selectedRow, setSelectedRow] = useState(null);
  const [loading, setLoading] = useState(false); // 🔥 Added loading state
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;
  const observer = useRef(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [hasMore, setHasMore] = useState(true); // Track if more data is availabl

  const [access, setAccess] = useState({});
  // console.log(access);
  useEffect(() => {
    async function getAccessDetails() {
      const fd = new FormData();
      fd.append('subMenu', sId);
      fd.append('menuId', mId);
      const res = await hitApi('permission/permission', 'getAccessDetails', fd);
      //
      if (res.success) {
        setAccess(res.data[0]);
      } else {
        setAccess({});
      }
    }
    getAccessDetails();
  }, []);
  // useEffect(() => { fetchBranches(); fetchConfig(); }, []);
  useEffect(() => {
    fetchBranches();
  }, []);

  async function fetchBranches() {
    try {
      const fd = new FormData();
      fd.append('programType', 'getBranchDetailsAll');
      fd.append('authToken', authToken);
      fd.append('token', token);
      fd.append('centerBranch', localStorage.getItem('currentBranchId') || '');
      fd.append('session', localStorage.getItem('sessionId') || '');
      const response = await axiosInstance.post('branch/branchCurl', fd);
      setBranches(response?.data?.data || []);
    } catch (error) {
      console.error('Error fetching branches:', error);
    }
  }

  const lastSubjectRef = useCallback(
    (node) => {
      // console.log('Here');
      if (!hasMore) return;
      if (observer.current) observer.current.disconnect();
      observer.current = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting) {
          // console.log("Intersected");
          setCurrentPage((prevPage) => prevPage + 1);
        }
        console.log('Observe');
      });
      if (node) observer.current.observe(node);
    },
    [loading, hasMore],
  );

  async function fetchSubjects(page, query) {
    if (!hasMore) return;
    setLoading(true);
    const fd = new FormData();
    fd.append('page', page);
    fd.append('limit', itemsPerPage);
    fd.append('searchTerm', query);
    try {
      const response = await hitApi(
        'reception/configReception_visitingCurl',
        'getVisitorPurposeDetails',
        fd,
      );
      // console.log(response);
      if (response.data && Array.isArray(response.data)) {
        setConfigs((prev) => (page === 1 ? response.data : [...prev, ...response.data]));
        setHasMore(response.data.length === itemsPerPage);
      } else {
        setHasMore(false);
      }
    } catch (error) {
      console.error('Error fetching subjects:', error);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchSubjects(currentPage, searchQuery);
  }, [currentPage, searchQuery, hasMore]);

  async function handleSubmit(event) {
    event.preventDefault(); // Prevent default form submission
    const fd = new FormData();
    const isEditing = editingId ? true : false; // Check if updating or adding
    fd.append('programType', isEditing ? 'updateVisitorPurpose' : 'addVisitorPurpose');
    fd.append('authToken', authToken);
    fd.append('token', token);
    fd.append('branch', selectedBranch);
    fd.append('name', name);
    fd.append('centerBranch', localStorage.getItem('currentBranchId') || '');
    fd.append('session', localStorage.getItem('sessionId') || '');
    if (isEditing) {
      fd.append('id', editingId); // Append ID only if editing
    }

    try {
      const response = await axiosInstance.post('reception/configReception_visitingCurl', fd);
      // console.log('Response from server:', response);
      if (response.data.type === 'success') {
        toast.success(response.data.message);
        setOpen(false);
        setEditingId(null);
        setSelectedBranch('');
        setName('');

        setConfigs([]); // Clear previous data
        setHasMore(true);
        setCurrentPage(1);
        fetchSubjects(1, '');
      } else {
        if (response?.data?.messages?.length > 0) {
          response?.data?.messages.forEach((msg) => toast.error(msg));
        } else {
          toast.error(response.data.message);
        }
      }
    } catch (error) {
      console.error('Error submitting form:', error);
    }
  }

  // Get Details
  async function handleEditConfig(configId) {
    try {
      const fd = new FormData();
      fd.append('programType', 'getDetailsForUpdate');
      fd.append('authToken', authToken);
      fd.append('token', token);
      fd.append('id', configId);
      fd.append('centerBranch', localStorage.getItem('currentBranchId') || '');
      fd.append('session', localStorage.getItem('sessionId') || '');

      const response = await axiosInstance.post('reception/configReception_visitingCurl', fd);
      // console.log('Edit API Response:', response?.data);

      if (response?.data?.data?.length > 0) {
        const data = response.data.data[0];

        setEditingId(configId);
        setSelectedBranch(data.branch_id || ''); // Ensure it's not undefined
        setName(data.name || ''); // Ensure it's not undefined
        setOpen(true);
      } else {
        console.error('No data found for editing.');
      }
    } catch (error) {
      console.error('Error fetching details:', error);
    }
  }

  async function handleDeleteConfig(configId) {
    const fd = new FormData();
    fd.append('programType', 'deleteVisitorPurpose');
    fd.append('authToken', authToken);
    fd.append('token', token);
    fd.append('id', configId); // Append the student ID
    fd.append('centerBranch', localStorage.getItem('currentBranchId') || '');
    fd.append('session', localStorage.getItem('sessionId') || '');
    try {
      const response = await axiosInstance.post('reception/configReception_visitingCurl', fd);
      console.log('Delete Response:', response);
      if (response.data.type === 'success') {
        toast.success(response.data.message);
        setConfigs([]); // Clear previous data
        setHasMore(true);
        setCurrentPage(1);
        fetchSubjects(1, '');
      } else {
        toast.error(response.data.message);
        fetchReferenceConfig(currentPage);
      }
    } catch (error) {
      console.error('Error deleting student:', error);
    }
  }

  // Handle modal open/close
  const handleOpen = () => {
    setEditingId(null); // Ensure it's not in edit mode
    setSelectedBranch(''); // Reset branch selection
    setName(''); // Reset name field
    setOpen(true);
  };

  function reload() {
    setConfigs([]); // Clear previous data
    setHasMore(true);
    setCurrentPage(1);
    fetchSubjects(1, '');
  }

  return (
    <>
      {/* No permission */}
      {access.is_view === '0' && (
        <Grid size={{ xs: 12, md: 12, lg: 12 }}>
          <Stack alignItems={'center'} justifyContent={'center'}>
            <img src={accessDenied} alt="" />
            <Typography variant="h1" color="error">
              Access Denied
            </Typography>
          </Stack>
        </Grid>
      )}
      {access.is_view === '1' && (
        <>
          <Grid container spacing={1}>
            <TextField
              size="small"
              onChange={(e) => {
                setHasMore(true);
                setCurrentPage(1);
                setSearchQuery(e.target.value);
              }}
              placeholder="Search"
              aria-label="Favorites"
            />
            <Box ml="auto">
              {access?.is_add === '1' && (
                <Button startIcon={<Add />} variant="text" color="primary" onClick={handleOpen}>
                  Add
                </Button>
              )}
            </Box>

            <Grid size={{ xs: 12, md: 12, lg: 12 }}></Grid>
            <Grid size={{ xs: 12, md: 12, lg: 12 }}></Grid>

            {configs.map((config, idx) => (
              <Grid
                ref={idx === configs.length - 1 ? lastSubjectRef : null}
                key={idx}
                sx={{
                  '&:hover': {
                    backgroundColor: '#f0f0f0', // Example: Light gray background on hover
                    cursor: 'pointer', // Example: Change cursor to pointer
                    transform: 'scale(1.02)', // Example: Slight scale effect
                    boxShadow: '0px 2px 4px rgba(0, 0, 0, 0.1)', // Example: Subtle shadow
                  },
                  transition: 'all 0.2s ease', // Smooth transitions
                }}
                size={{ xs: 12, md: 12, lg: 12 }}
              >
                <Box>
                  <BlankCard>
                    <CardContent>
                      <Stack direction={'row'} gap={2} alignItems="center">
                        <Avatar alt="Remy Sharp" />
                        <Box>
                          <Typography variant="h6" textOverflow={'ellipsis'} noWrap>
                            {config.name}
                          </Typography>
                          <Typography
                            variant="caption"
                            noWrap
                            textOverflow={'ellipsis'}
                            sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}
                          >
                            {/* <IconMapPin size="14" /> */}
                            {config.branchName}
                          </Typography>
                        </Box>
                        <Box ml="auto">
                          {access?.is_edit === '1' && (
                            <Button
                              color="primary"
                              startIcon={<Edit />}
                              onClick={() => handleEditConfig(config.id)}
                            >
                              Edit
                            </Button>
                          )}
                          {access?.is_delete === '1' && (
                            <Button
                              color="error"
                              style={{ marginLeft: '5px' }}
                              startIcon={<Delete />}
                              onClick={() => {
                                setSelectedRow(config);
                                setDeleteModal(true);
                              }}
                            >
                              Delete
                            </Button>
                          )}
                        </Box>
                      </Stack>
                    </CardContent>
                  </BlankCard>
                </Box>
              </Grid>
            ))}
          </Grid>

          {/* No Data Message */}
          {configs.length === 0 && (
            <Grid size={{ xs: 12, md: 12, lg: 12 }}>
              <Stack alignItems={'center'} justifyContent={'center'}>
                <img src={NoData} alt="" width={350} />
                <Typography variant="h1" color="initial">
                  No Record Found.
                </Typography>
              </Stack>
            </Grid>
          )}
          {loading && (
            <Grid mt={2} size={{ xs: 12, md: 12, lg: 12 }}>
              <Typography align="center">Loading...</Typography>
            </Grid>
          )}

        {/* Add/Edit Visitor Log Config Modal */}
<Modal open={open} onClose={() => setOpen(false)}>
  <Box
    sx={{
      position: 'absolute',
      top: '50%',
      left: '50%',
      transform: 'translate(-50%, -50%)',
      width: { xs: '90%', sm: 400 }, // responsive width
      bgcolor: 'background.paper',
      boxShadow: 24,
      p: { xs: 2.5, sm: 4 }, // smaller padding on mobile
      borderRadius: 2,
      maxHeight: { xs: '90vh', sm: 'none' },
      overflowY: { xs: 'auto', sm: 'visible' }, // scroll on mobile
    }}
  >
    <Typography
      variant="h6"
      mb={2}
      textAlign={{ xs: 'center', sm: 'left' }}
    >
      {editingId ? 'Edit Visitor Log Config' : 'Add Visitor Log Config'}
    </Typography>

    <CustomFormLabel htmlFor="branch-select">Select Branch *</CustomFormLabel>
    <CustomSelect
      id="branch"
      name="branch"
      value={selectedBranch}
      onChange={(e) => setSelectedBranch(e.target.value)}
      fullWidth
      variant="outlined"
      displayEmpty
      sx={{
        '& .MuiSelect-select': {
          whiteSpace: 'nowrap',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          display: 'block',
          maxWidth: '100%',
        },
      }}
    >
      <MenuItem value="" disabled>
        Select a Branch *
      </MenuItem>
      {branches.map((branch) => (
        <MenuItem
          key={branch.id}
          value={branch.id}
          sx={{
            whiteSpace: 'normal',
            wordBreak: 'break-word',
          }}
        >
          {branch.name}
        </MenuItem>
      ))}
    </CustomSelect>

    <CustomFormLabel htmlFor="branch-select" sx={{ mt: 2 }}>
      Config Name
    </CustomFormLabel>

    <CustomTextField
      fullWidth
      placeholder="Enter Name"
      value={name}
      onChange={(e) => setName(e.target.value)}
    />

    <Box
      mt={4}
      display="flex"
      justifyContent={{ xs: 'center', sm: 'space-between' }}
      flexDirection={{ xs: 'column', sm: 'row' }}
      gap={2}
    >
      <Button
        fullWidth
        variant="outlined"
        onClick={() => setOpen(false)}
        sx={{
          fontSize: { xs: '0.85rem', sm: '1rem' },
          py: { xs: 1, sm: 1.5 },
        }}
      >
        Cancel
      </Button>
      <Button
        fullWidth
        startIcon={editingId ? <Edit /> : <Add />}
        variant="text"
        color="primary"
        onClick={handleSubmit}
        sx={{
          fontSize: { xs: '0.85rem', sm: '1rem' },
          py: { xs: 1, sm: 1.5 },
        }}
      >
        {editingId ? 'Update' : 'Create Visitor Log Config'}
      </Button>
    </Box>
  </Box>
</Modal>

{/* Delete Modal */}
<Modal
  open={deleteModal}
  onClose={() => {
    setDeleteModal(false);
  }}
  aria-labelledby="modal-modal-title"
  aria-describedby="modal-modal-description"
>
  <Box
    sx={{
      position: 'absolute',
      top: '50%',
      left: '50%',
      transform: 'translate(-50%, -50%)',
      width: { xs: '90%', sm: 400 },
      bgcolor: 'background.paper',
      boxShadow: 24,
      p: { xs: 2.5, sm: 4 },
      borderRadius: 2,
      border: 'none',
      outline: 'none',
      maxHeight: { xs: '90vh', sm: 'none' },
      overflowY: { xs: 'auto', sm: 'visible' },
    }}
  >
    <Typography
      id="modal-modal-title"
      variant="h6"
      component="h2"
      textAlign={{ xs: 'center', sm: 'left' }}
    >
      Delete Record
    </Typography>
    <Typography
      id="modal-modal-description"
      sx={{
        mt: 2,
        textAlign: { xs: 'center', sm: 'left' },
      }}
    >
      Are you sure you want to delete this record? This action cannot be reverted.
    </Typography>

    <Stack
      mt={3}
      direction={{ xs: 'column', sm: 'row' }}
      gap={2}
      justifyContent={{ xs: 'center', sm: 'end' }}
    >
      <Button
        onClick={() => {
          setDeleteModal(false);
          setSelectwedRow(null);
        }}
        variant="text"
        sx={{
          fontSize: { xs: '0.85rem', sm: '1rem' },
          width: { xs: '100%', sm: 'auto' },
        }}
      >
        Cancel
      </Button>
      <Button
        onClick={() => {
          if (selectedRow) {
            handleDeleteConfig(selectedRow.id);
            setDeleteModal(false);
            setSelectedRow(null);
          }
        }}
        startIcon={<Delete />}
        variant="text"
        color="error"
        sx={{
          fontSize: { xs: '0.85rem', sm: '1rem' },
          width: { xs: '100%', sm: 'auto' },
        }}
      >
        Delete
      </Button>
    </Stack>
  </Box>
</Modal>

        </>
      )}
    </>
  );
};

export default VisitorLogConfig;
