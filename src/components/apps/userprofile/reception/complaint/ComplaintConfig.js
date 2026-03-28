import React, { useCallback, useEffect, useRef, useState } from 'react';
import BlankCard from '/src/components/shared/BlankCard';
import {
  CardContent,
  Box,
  Stack,
  Avatar,
  Button,
  Typography,
  Chip,
  TextField,
  InputAdornment,
  Modal,
  MenuItem,
  Skeleton,
} from '@mui/material';
import Grid from '@mui/material/Grid2';
import { IconMapPin } from '@tabler/icons';
import { axiosInstance } from '/src/views/authentication/authForms/ApiInstance';
import { useNavigate } from 'react-router'; // Import useNavigate
import CustomFormLabel from '/src/components/forms/theme-elements/CustomFormLabel';
import CustomSelect from '/src/components/forms/theme-elements/CustomSelect';
import toast from 'react-hot-toast';
import { Add, Delete, Edit } from '@mui/icons-material';
import NoData from 'src/assets/NoData.jpg';
import { hitApi } from '../../../../../api/apiCall';
import accessDenied from 'src/assets/access-denied.png';
import { buttonStyle } from '../../../../../utils/buttonStyle';

const mId = 2;
const sId = 10;

const ComplaintConfig = () => {
  const navigate = useNavigate();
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

  const [searchQuery, setSearchQuery] = useState('');
  const [hasMore, setHasMore] = useState(true); // Track if more data is available
  const itemsPerPage = 5;
  const observer = useRef(null);
  const [loading, setLoading] = useState(false); // 🔥 Added loading state
  const [currentPage, setCurrentPage] = useState(1);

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

  useEffect(() => {
    fetchBranches();
  }, []);

  async function fetchBranches() {
    try {
      const fd = new FormData();
      fd.append('programType', 'getBranchDetailsAll');
      fd.append('authToken', authToken);
      fd.append('token', token);
      fd.append('session', localStorage.getItem('sessionId') || '');
      fd.append('centerBranch', localStorage.getItem('currentBranchId') || '');

      const response = await axiosInstance.post('branch/branchCurl', fd);
      setBranches(response?.data?.data || []);
    } catch (error) {
      console.error('Error fetching branches:', error);
    }
  }

  async function handleSubmit(event) {
    event.preventDefault(); // Prevent default form submission
    const fd = new FormData();
    const isEditing = editingId ? true : false; // Check if updating or adding
    fd.append('programType', isEditing ? 'updateComplaintType' : 'addComplaintType');
    fd.append('authToken', authToken);
    fd.append('token', token);
    fd.append('branch', selectedBranch);
    fd.append('name', name);
    fd.append('centerBranch', localStorage.getItem('currentBranchId') || '');
    fd.append('session', localStorage.getItem('sessionId') || '');

    if (isEditing) {
      fd.append('id', editingId); // Append ID only if editing
    }

    // Logging the submitted data
    // console.log('Submitting the following data:');
    // for (let pair of fd.entries()) {
    //   console.log(pair[0] + ': ' + pair[1]);
    // }

    try {
      const response = await axiosInstance.post('reception/configReception_complaintTypeCurl', fd);
      // console.log('Response from server:', response);
      if (response.data.success) {
        toast.success(response.data.message);
        setOpen(false);
        setEditingId(null);
        setSelectedBranch('');
        setName('');
        setConfigs([]);
        setCurrentPage(1);
        setHasMore(true);
        fetchConfig(currentPage, '');
      } else {
        if (response.data.success) {
          toast.success(response.data.message);
        } else {
          response.data.messages.forEach((element) => {
            toast.error(element);
          });
        }
      }
    } catch (error) {
      console.error('Error submitting form:', error);
    }
  }

  async function handleEditConfig(configId) {
    try {
      const fd = new FormData();
      fd.append('programType', 'getDetailsForUpdate');
      fd.append('authToken', authToken);
      fd.append('token', token);
      fd.append('id', configId);
      fd.append('centerBranch', localStorage.getItem('currentBranchId') || '');
      fd.append('session', localStorage.getItem('sessionId') || '');

      const response = await axiosInstance.post('reception/configReception_complaintTypeCurl', fd);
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
    fd.append('programType', 'deleteComplaintType');
    fd.append('authToken', authToken);
    fd.append('token', token);
    fd.append('id', configId); // Append the student ID
    fd.append('centerBranch', localStorage.getItem('currentBranchId') || '');
    fd.append('session', localStorage.getItem('sessionId') || '');

    try {
      const response = await axiosInstance.post('reception/configReception_complaintTypeCurl', fd);
      // console.log('Delete Response:', response);
      if (response.data.type === 'success') {
        toast.success(response.data.message);
        setConfigs([]);
        setCurrentPage(1);
        setHasMore(true);
        fetchConfig(currentPage, '');
      } else {
        toast.error(response.data.message);
        fetchConfig(currentPage);
      }

      // Refresh the list after deletion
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

  // Program for fetching data with infinite lodaing...
  async function fetchConfig(page, query) {
    if (loading || !hasMore) return;
    setLoading(true);
    const fd = new FormData();
    fd.append('programType', 'getComplaintTypeDetails');
    fd.append('authToken', authToken);
    fd.append('token', token);
    fd.append('page', page);
    fd.append('limit', itemsPerPage);
    fd.append('searchTerm', query);
    fd.append('session', localStorage.getItem('sessionId') || '');
    fd.append('centerBranch', localStorage.getItem('currentBranchId') || '');
    try {
      const response = await axiosInstance.post('reception/configReception_complaintTypeCurl', fd);
      // console.log(response);
      if (response.data && Array.isArray(response.data.data)) {
        setConfigs((prev) => (page === 1 ? response.data.data : [...prev, ...response.data.data]));
        setHasMore(response.data.data.length === itemsPerPage);
      } else {
        setHasMore(false);
      }
    } catch (error) {
      console.error('Error fetching subjects:', error);
    } finally {
      setLoading(false);
    }
  }

  const lastSubjectRef = useCallback(
    (node) => {
      if (loading || !hasMore) return;
      if (observer.current) observer.current.disconnect();
      observer.current = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting) {
          setCurrentPage((prevPage) => prevPage + 1);
        }
      });
      if (node) observer.current.observe(node);
    },
    [loading, hasMore],
  );

  useEffect(() => {
    fetchConfig(currentPage, searchQuery);
  }, [currentPage, searchQuery, hasMore]);

  return (
    <>
      {/* No permission */}
      {access?.is_view === '0' && (
        <Grid size={{ xs: 12, md: 12, lg: 12 }}>
          <Stack alignItems={'center'} justifyContent={'center'}>
            <img src={accessDenied} alt="" />
            <Typography variant="h1" color="error">
              Access Denied
            </Typography>
          </Stack>
        </Grid>
      )}
      {access?.is_view === '1' && (
        <>
          <Grid container spacing={1}>
            <TextField
              size="small"
              onChange={(e) => {
                setConfigs([]);
                setHasMore(true);
                setCurrentPage(1);
                setSearchQuery(e.target.value);
              }}
              placeholder="Search"
              aria-label="Favorites"
            />
            <Box ml="auto">
              {access?.is_add === '1' && (
                <Button
                  startIcon={<Add />}
                  variant="contained"
                  color="primary"
                  onClick={handleOpen}
                >
                  Add
                </Button>
              )}
            </Box>

            <Grid size={{ xs: 12, md: 12, lg: 12 }}></Grid>
            <Grid size={{ xs: 12, md: 12, lg: 12 }}></Grid>

            {/* 🔥 Show Skeleton Loader when loading */}
            {loading &&
              configs.length === 0 &&
              Array.from(new Array(5)).map((_, index) => (
                <Grid key={index} size={{ xs: 12, md: 12, lg: 12 }}>
                  <BlankCard>
                    <CardContent>
                      <Stack direction="row" gap={2} alignItems="center">
                        <Skeleton variant="circular" width={40} height={40} />
                        <Box>
                          <Skeleton variant="text" width={120} height={24} />
                          <Skeleton variant="text" width={80} height={16} />
                        </Box>
                        <Box ml="auto">
                          <Skeleton variant="text" width={100} height={20} />
                        </Box>
                      </Stack>
                    </CardContent>
                  </BlankCard>
                </Grid>
              ))}

            {configs.map((config, index) => (
              <Grid
                ref={index === configs.length - 1 ? lastSubjectRef : null}
                key={config.id}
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
                    <Box
                      sx={{
                        backgroundColor: index % 2 === 0 ? 'white' : '#ECF2FF',
                      }}
                    >
                      <CardContent
                        sx={{
                          pt: { xs: '20px', sm: '24px', lg: '24px' },
                          pr: { xs: '20px', sm: '24px', lg: '24px' },
                          pb: { xs: '5px !important', sm: '24px', lg: '24px !important' },
                          pl: { xs: '20px', sm: '24px', lg: '24px' },
                        }}
                      >
                        <Stack
                          direction={{ xs: 'column', sm: 'row' }}
                          gap={2}
                          alignItems={{ xs: 'flex-start', sm: 'center' }}
                          flexWrap="wrap"
                        >
                          <Box display="flex" alignItems="center" gap={2} minWidth={0}>
                            <Avatar alt="Remy Sharp" />
                            <Box minWidth={0}>
                              <Typography
                                variant="h6"
                                textOverflow={'ellipsis'}
                                noWrap
                                sx={{
                                  maxWidth: '100%',
                                  overflow: 'hidden',
                                  textOverflow: 'ellipsis',
                                }}
                              >
                                {config.name}
                              </Typography>
                              <Typography
                                variant="caption"
                                sx={{
                                  maxWidth: '100%',
                                  overflow: 'hidden',
                                  textOverflow: 'ellipsis',
                                  display: 'flex',
                                  alignItems: 'center',
                                  gap: 0.5,
                                }}
                              >
                                <IconMapPin size="14" />
                                {config.branchName}
                              </Typography>
                            </Box>
                          </Box>
                          {/* buttons */}
                          <Box
                            sx={{
                              width: '100%',
                              height: '1px',
                              backgroundColor: 'rgba(0, 0, 0, 0.12)',
                              display: { xs: 'block', sm: 'none' },
                              mb: -3,
                            }}
                          />
                          <Stack
                            direction="row"
                            gap={1}
                            alignItems="center"
                            justifyContent="center"
                            sx={{
                              width: { xs: '100%', sm: 'auto' },
                              marginLeft: { xs: 0, sm: 'auto' },
                              mt: { xs: 2, sm: 0 },
                            }}
                          >
                            <Box
                              sx={{
                                display: 'flex',
                                width: { xs: '100%', sm: 'auto' },
                                justifyContent: { xs: 'space-between', sm: 'unset' },
                                alignItems: 'center',
                                flexDirection: { xs: 'row', sm: 'row' },
                              }}
                            >
                              {access?.is_add === '1' && (
                                <Box
                                  sx={{
                                    display: 'flex',
                                    width: { xs: '100%', sm: 'auto' },
                                    justifyContent: { xs: 'space-between', sm: 'unset' },
                                    alignItems: 'center',
                                    flexDirection: { xs: 'row', sm: 'row' },
                                  }}
                                >
                                  <Button
                                    sx={buttonStyle}
                                    fullWidth={true}
                                    color="primary"
                                    startIcon={<Edit />}
                                    onClick={() => handleEditConfig(config.id)}
                                  >
                                    Edit
                                  </Button>
                                </Box>
                              )}
                              {access?.is_edit === '1' && access?.is_delete === '1' && (
                                <Box
                                  sx={{
                                    width: '1px',
                                    height: '24px',
                                    bgcolor: 'rgba(0, 0, 0, 0.12)',
                                    alignSelf: 'center',
                                    mx: { xs: 0, sm: 1 },
                                  }}
                                />
                              )}

                              {access?.is_delete === '1' && (
                                <Box
                                  sx={{
                                    width: { xs: '100%', sm: 'auto' },
                                    display: 'flex',
                                    justifyContent: { xs: 'center', sm: 'flex-end' },
                                  }}
                                >
                                  <Button
                                    sx={buttonStyle}
                                    color="error"
                                    fullWidth={true}
                                    startIcon={<Delete />}
                                    onClick={() => {
                                      setSelectedRow(config);
                                      setDeleteModal(true);
                                    }}
                                  >
                                    Delete
                                  </Button>
                                </Box>
                              )}
                            </Box>
                          </Stack>
                        </Stack>
                      </CardContent>
                    </Box>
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

          <Modal open={open} onClose={() => setOpen(false)}>
            <Box
              sx={{
                position: 'absolute',
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
                width: { xs: '90%', sm: 400 }, // ✅ responsive width
                bgcolor: 'background.paper',
                boxShadow: 24,
                p: { xs: 2, sm: 4 }, // ✅ smaller padding for mobile
                borderRadius: 2,
              }}
            >
              <Typography variant="h6" mb={2} textAlign={{ xs: 'center', sm: 'left' }}>
                {editingId ? 'Edit Complaint Type' : 'Add Complaint Type'}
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

              <TextField
                fullWidth
                label="Name"
                margin="normal"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />

              <Box mt={2} display="flex" flexDirection={{ xs: 'column', sm: 'row' }} gap={2}>
                <Button
                  fullWidth
                  variant="contained"
                  color="error"
                  onClick={() => setOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  fullWidth
                  variant="contained"
                  color="primary"
                  onClick={handleSubmit}
                >
                  {editingId ? 'Update' : 'Submit'}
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
                width: { xs: '90%', sm: 400 }, // ✅ responsive
                bgcolor: 'background.paper',
                boxShadow: 24,
                p: { xs: 2, sm: 4 }, // ✅ smaller padding for mobile
                borderRadius: 2,
                border: 'none',
                outline: 'none',
              }}
            >
              <Typography id="modal-modal-title" variant="h6" component="h2" textAlign={{ xs: 'center', sm: 'left' }}>
                Delete Record
              </Typography>
              <Typography id="modal-modal-description" sx={{ mt: 2, textAlign: { xs: 'center', sm: 'left' } }}>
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
                  fullWidth={false}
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
                  fullWidth={false}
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

export default ComplaintConfig;
